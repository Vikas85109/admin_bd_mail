import { query } from '../config/db.js';

export async function getEmails(req, res) {
  try {
    const { account_id, folder, page, limit: pageLimit, search } = req.query;

    if (!account_id) {
      return res.status(400).json({ error: 'account_id is required' });
    }

    const currentPage = parseInt(page) || 1;
    const limit = parseInt(pageLimit) || 50;
    const offset = (currentPage - 1) * limit;

    let sql = `
      SELECT id, account_id, message_uid, folder, from_address, from_name,
             to_address, subject, received_at, is_read, is_starred, has_attachments, created_at
      FROM emails
      WHERE account_id = ?
    `;
    const params = [account_id];

    if (folder) {
      sql += ' AND folder = ?';
      params.push(folder);
    }

    if (search) {
      sql += ' AND (subject LIKE ? OR from_address LIKE ? OR from_name LIKE ?)';
      const searchTerm = `%${search}%`;
      params.push(searchTerm, searchTerm, searchTerm);
    }

    // Get total count
    const countSql = sql.replace(/SELECT .+? FROM/, 'SELECT COUNT(*) as total FROM');
    const countResult = await query(countSql, params);
    const total = countResult[0].total;

    sql += ' ORDER BY received_at DESC LIMIT ? OFFSET ?';
    params.push(limit, offset);

    const emails = await query(sql, params);

    res.json({
      emails,
      pagination: {
        page: currentPage,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      }
    });
  } catch (err) {
    console.error('Get emails error:', err);
    res.status(500).json({ error: 'Failed to fetch emails' });
  }
}

export async function getEmailById(req, res) {
  try {
    const emails = await query(`
      SELECT e.*, ea.email_address as account_email
      FROM emails e
      JOIN email_accounts ea ON e.account_id = ea.id
      WHERE e.id = ?
    `, [req.params.id]);

    if (emails.length === 0) {
      return res.status(404).json({ error: 'Email not found' });
    }

    // Mark as read
    await query('UPDATE emails SET is_read = 1 WHERE id = ?', [req.params.id]);

    // Get attachments
    const attachments = await query('SELECT * FROM email_attachments WHERE email_id = ?', [req.params.id]);

    res.json({ ...emails[0], is_read: true, attachments });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch email' });
  }
}

export async function markAsRead(req, res) {
  try {
    const { is_read } = req.body;
    await query('UPDATE emails SET is_read = ? WHERE id = ?', [is_read ? 1 : 0, req.params.id]);
    res.json({ message: 'Email updated' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to update email' });
  }
}

export async function toggleStar(req, res) {
  try {
    await query('UPDATE emails SET is_starred = NOT is_starred WHERE id = ?', [req.params.id]);
    res.json({ message: 'Star toggled' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to toggle star' });
  }
}

export async function deleteEmail(req, res) {
  try {
    const result = await query('DELETE FROM emails WHERE id = ?', [req.params.id]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Email not found' });
    }
    res.json({ message: 'Email deleted' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete email' });
  }
}

export async function getSyncLogs(req, res) {
  try {
    const { account_id } = req.query;
    let sql = `
      SELECT sl.*, ea.email_address
      FROM email_sync_logs sl
      JOIN email_accounts ea ON sl.account_id = ea.id
    `;
    const params = [];

    if (account_id) {
      sql += ' WHERE sl.account_id = ?';
      params.push(account_id);
    }

    sql += ' ORDER BY sl.started_at DESC LIMIT 100';

    const logs = await query(sql, params);
    res.json(logs);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch sync logs' });
  }
}
