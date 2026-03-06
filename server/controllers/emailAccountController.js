import { query } from '../config/db.js';
import { encrypt } from '../config/encryption.js';

export async function getAllEmailAccounts(req, res) {
  try {
    const { domain_id } = req.query;
    let sql = `
      SELECT ea.*, d.domain_name, s.name as server_name, s.id as server_id,
             (SELECT COUNT(*) FROM emails e WHERE e.account_id = ea.id) as email_count
      FROM email_accounts ea
      JOIN domains d ON ea.domain_id = d.id
      JOIN servers s ON d.server_id = s.id
    `;
    const params = [];

    if (domain_id) {
      sql += ' WHERE ea.domain_id = ?';
      params.push(domain_id);
    }

    sql += ' ORDER BY ea.created_at DESC';

    const accounts = await query(sql, params);
    const sanitized = accounts.map(a => ({ ...a, password: undefined }));
    res.json(sanitized);
  } catch (err) {
    console.error('Get email accounts error:', err);
    res.status(500).json({ error: 'Failed to fetch email accounts' });
  }
}

export async function getEmailAccountById(req, res) {
  try {
    const accounts = await query(`
      SELECT ea.*, d.domain_name, s.name as server_name, s.id as server_id
      FROM email_accounts ea
      JOIN domains d ON ea.domain_id = d.id
      JOIN servers s ON d.server_id = s.id
      WHERE ea.id = ?
    `, [req.params.id]);

    if (accounts.length === 0) {
      return res.status(404).json({ error: 'Email account not found' });
    }

    const account = { ...accounts[0], password: undefined };
    res.json(account);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch email account' });
  }
}

export async function createEmailAccount(req, res) {
  try {
    const { domain_id, email_prefix, display_name, password, quota_mb } = req.body;

    if (!domain_id || !email_prefix || !password) {
      return res.status(400).json({ error: 'Domain, email prefix, and password are required' });
    }

    // Get domain to build full email address
    const domains = await query('SELECT * FROM domains WHERE id = ?', [domain_id]);
    if (domains.length === 0) {
      return res.status(400).json({ error: 'Domain not found' });
    }

    const email_address = `${email_prefix}@${domains[0].domain_name}`;

    // Check uniqueness
    const existing = await query('SELECT id FROM email_accounts WHERE email_address = ?', [email_address]);
    if (existing.length > 0) {
      return res.status(400).json({ error: 'Email address already exists' });
    }

    const encryptedPassword = encrypt(password);

    const result = await query(
      `INSERT INTO email_accounts (domain_id, email_address, display_name, password, quota_mb)
       VALUES (?, ?, ?, ?, ?)`,
      [domain_id, email_address, display_name || email_prefix, encryptedPassword, quota_mb || 500]
    );

    res.status(201).json({ id: result.insertId, email_address, message: 'Email account created successfully' });
  } catch (err) {
    console.error('Create email account error:', err);
    res.status(500).json({ error: 'Failed to create email account' });
  }
}

export async function updateEmailAccount(req, res) {
  try {
    const { display_name, password, quota_mb, is_active } = req.body;
    const { id } = req.params;

    const existing = await query('SELECT * FROM email_accounts WHERE id = ?', [id]);
    if (existing.length === 0) {
      return res.status(404).json({ error: 'Email account not found' });
    }

    const encryptedPassword = password ? encrypt(password) : existing[0].password;

    await query(
      `UPDATE email_accounts SET display_name = ?, password = ?, quota_mb = ?, is_active = ? WHERE id = ?`,
      [
        display_name || existing[0].display_name,
        encryptedPassword,
        quota_mb || existing[0].quota_mb,
        is_active !== undefined ? is_active : existing[0].is_active,
        id
      ]
    );

    res.json({ message: 'Email account updated successfully' });
  } catch (err) {
    console.error('Update email account error:', err);
    res.status(500).json({ error: 'Failed to update email account' });
  }
}

export async function deleteEmailAccount(req, res) {
  try {
    const result = await query('DELETE FROM email_accounts WHERE id = ?', [req.params.id]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Email account not found' });
    }
    res.json({ message: 'Email account deleted successfully' });
  } catch (err) {
    console.error('Delete email account error:', err);
    res.status(500).json({ error: 'Failed to delete email account' });
  }
}
