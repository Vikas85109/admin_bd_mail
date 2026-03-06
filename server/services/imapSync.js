import { ImapFlow } from 'imapflow';
import { simpleParser } from 'mailparser';
import cron from 'node-cron';
import { query } from '../config/db.js';
import { decrypt } from '../config/encryption.js';
import { emitNewEmail, emitSyncStatus } from '../socket/socketHandler.js';

let isSyncing = false;

async function syncAccount(account, io) {
  const logId = await createSyncLog(account.id);

  try {
    const client = new ImapFlow({
      host: account.imap_host,
      port: account.imap_port,
      secure: account.security_type === 'SSL',
      auth: {
        user: account.email_address,
        pass: decrypt(account.password)
      },
      logger: false,
      emitLogs: false
    });

    await client.connect();
    const lock = await client.getMailboxLock('INBOX');

    let fetchedCount = 0;

    try {
      // Get the last known UID for this account
      const lastEmails = await query(
        `SELECT message_uid FROM emails WHERE account_id = ? AND folder = 'INBOX'
         ORDER BY CAST(message_uid AS UNSIGNED) DESC LIMIT 1`,
        [account.id]
      );

      let searchCriteria;
      if (lastEmails.length > 0) {
        const lastUid = parseInt(lastEmails[0].message_uid);
        searchCriteria = { uid: `${lastUid + 1}:*` };
      } else {
        // First sync: fetch last 50 emails
        const status = client.mailbox;
        const totalMessages = status.exists;
        if (totalMessages === 0) {
          lock.release();
          await client.logout();
          await updateSyncLog(logId, 'success', 0);
          return;
        }
        const startSeq = Math.max(1, totalMessages - 49);
        searchCriteria = `${startSeq}:*`;
      }

      const fetchOptions = {
        uid: true,
        envelope: true,
        source: true,
        bodyStructure: true
      };

      const fetchMethod = lastEmails.length > 0
        ? client.fetch(searchCriteria, fetchOptions, { uid: true })
        : client.fetch(searchCriteria, fetchOptions);

      for await (const msg of fetchMethod) {
        const uid = String(msg.uid);

        // Skip if already exists
        const exists = await query(
          'SELECT id FROM emails WHERE account_id = ? AND message_uid = ? AND folder = ?',
          [account.id, uid, 'INBOX']
        );

        if (exists.length > 0) continue;

        // Parse the email
        let parsed;
        try {
          parsed = await simpleParser(msg.source);
        } catch {
          continue;
        }

        const fromAddr = parsed.from?.value?.[0]?.address || '';
        const fromName = parsed.from?.value?.[0]?.name || '';
        const toAddr = parsed.to?.value?.map(t => t.address).join(', ') || '';
        const ccAddr = parsed.cc?.value?.map(c => c.address).join(', ') || '';
        const hasAttachments = parsed.attachments && parsed.attachments.length > 0;

        await query(
          `INSERT INTO emails (account_id, message_uid, folder, from_address, from_name, to_address,
           cc_address, subject, body_text, body_html, received_at, has_attachments)
           VALUES (?, ?, 'INBOX', ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            account.id, uid, fromAddr, fromName, toAddr, ccAddr,
            parsed.subject || '(No Subject)',
            parsed.text || '',
            parsed.html || '',
            parsed.date || new Date(),
            hasAttachments ? 1 : 0
          ]
        );

        const insertedEmail = await query('SELECT LAST_INSERT_ID() as id');
        const emailId = insertedEmail[0].id;

        // Save attachments metadata
        if (hasAttachments) {
          for (const att of parsed.attachments) {
            await query(
              `INSERT INTO email_attachments (email_id, filename, mime_type, size_bytes, storage_path)
               VALUES (?, ?, ?, ?, ?)`,
              [emailId, att.filename || 'unnamed', att.contentType, att.size, `attachments/${emailId}/${att.filename}`]
            );
          }
        }

        fetchedCount++;

        // Emit real-time notification
        emitNewEmail(io, account.id, {
          id: emailId,
          account_id: account.id,
          from_address: fromAddr,
          from_name: fromName,
          subject: parsed.subject || '(No Subject)',
          received_at: parsed.date || new Date(),
          is_read: false
        });
      }
    } finally {
      lock.release();
    }

    await client.logout();

    // Update last synced
    await query('UPDATE email_accounts SET last_synced_at = NOW() WHERE id = ?', [account.id]);
    await updateSyncLog(logId, 'success', fetchedCount);

    if (fetchedCount > 0) {
      emitSyncStatus(io, account.id, {
        status: 'success',
        fetchedCount,
        timestamp: new Date()
      });
    }
  } catch (err) {
    console.error(`Sync failed for ${account.email_address}:`, err.message);
    await updateSyncLog(logId, 'failed', 0, err.message);

    emitSyncStatus(io, account.id, {
      status: 'failed',
      error: err.message,
      timestamp: new Date()
    });
  }
}

async function createSyncLog(accountId) {
  const result = await query(
    'INSERT INTO email_sync_logs (account_id, status) VALUES (?, ?)',
    [accountId, 'started']
  );
  return result.insertId;
}

async function updateSyncLog(logId, status, emailsFetched, errorMessage = null) {
  await query(
    'UPDATE email_sync_logs SET status = ?, emails_fetched = ?, error_message = ?, finished_at = NOW() WHERE id = ?',
    [status, emailsFetched, errorMessage, logId]
  );
}

async function runSync(io) {
  if (isSyncing) {
    console.log('Sync already in progress, skipping...');
    return;
  }

  isSyncing = true;

  try {
    const accounts = await query(`
      SELECT ea.*, d.domain_name, s.imap_host, s.imap_port, s.security_type
      FROM email_accounts ea
      JOIN domains d ON ea.domain_id = d.id
      JOIN servers s ON d.server_id = s.id
      WHERE ea.is_active = 1 AND s.is_active = 1 AND d.is_active = 1
    `);

    for (const account of accounts) {
      await syncAccount(account, io);
    }
  } catch (err) {
    console.error('Sync run error:', err);
  } finally {
    isSyncing = false;
  }
}

export function startSyncCron(io) {
  const interval = process.env.SYNC_INTERVAL || 30;
  console.log(`IMAP sync cron started (every ${interval} seconds)`);

  // Run every N seconds
  cron.schedule(`*/${interval} * * * * *`, () => {
    runSync(io);
  });
}

// Manual sync trigger for a single account
export async function triggerManualSync(accountId, io) {
  const accounts = await query(`
    SELECT ea.*, d.domain_name, s.imap_host, s.imap_port, s.security_type
    FROM email_accounts ea
    JOIN domains d ON ea.domain_id = d.id
    JOIN servers s ON d.server_id = s.id
    WHERE ea.id = ? AND ea.is_active = 1
  `, [accountId]);

  if (accounts.length === 0) {
    throw new Error('Account not found or inactive');
  }

  await syncAccount(accounts[0], io);
}
