import { query } from '../config/db.js';
import { encrypt, decrypt } from '../config/encryption.js';
import { ImapFlow } from 'imapflow';

export async function getAllServers(req, res) {
  try {
    const servers = await query(`
      SELECT s.*, COUNT(d.id) as domain_count
      FROM servers s
      LEFT JOIN domains d ON s.id = d.server_id
      GROUP BY s.id
      ORDER BY s.created_at DESC
    `);

    // Don't send passwords to frontend
    const sanitized = servers.map(s => ({ ...s, password: undefined }));
    res.json(sanitized);
  } catch (err) {
    console.error('Get servers error:', err);
    res.status(500).json({ error: 'Failed to fetch servers' });
  }
}

export async function getServerById(req, res) {
  try {
    const servers = await query('SELECT * FROM servers WHERE id = ?', [req.params.id]);
    if (servers.length === 0) {
      return res.status(404).json({ error: 'Server not found' });
    }
    const server = { ...servers[0], password: undefined };
    res.json(server);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch server' });
  }
}

export async function createServer(req, res) {
  try {
    const { name, imap_host, smtp_host, imap_port, smtp_port, security_type, username, password } = req.body;

    if (!name || !imap_host || !smtp_host || !username || !password) {
      return res.status(400).json({ error: 'Name, IMAP host, SMTP host, username, and password are required' });
    }

    const encryptedPassword = encrypt(password);

    const result = await query(
      `INSERT INTO servers (name, imap_host, smtp_host, imap_port, smtp_port, security_type, username, password)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [name, imap_host, smtp_host, imap_port || 993, smtp_port || 465, security_type || 'SSL', username, encryptedPassword]
    );

    res.status(201).json({ id: result.insertId, message: 'Server created successfully' });
  } catch (err) {
    console.error('Create server error:', err);
    res.status(500).json({ error: 'Failed to create server' });
  }
}

export async function updateServer(req, res) {
  try {
    const { name, imap_host, smtp_host, imap_port, smtp_port, security_type, username, password } = req.body;
    const { id } = req.params;

    const existing = await query('SELECT * FROM servers WHERE id = ?', [id]);
    if (existing.length === 0) {
      return res.status(404).json({ error: 'Server not found' });
    }

    const encryptedPassword = password ? encrypt(password) : existing[0].password;

    await query(
      `UPDATE servers SET name = ?, imap_host = ?, smtp_host = ?, imap_port = ?, smtp_port = ?,
       security_type = ?, username = ?, password = ? WHERE id = ?`,
      [
        name || existing[0].name,
        imap_host || existing[0].imap_host,
        smtp_host || existing[0].smtp_host,
        imap_port || existing[0].imap_port,
        smtp_port || existing[0].smtp_port,
        security_type || existing[0].security_type,
        username || existing[0].username,
        encryptedPassword,
        id
      ]
    );

    res.json({ message: 'Server updated successfully' });
  } catch (err) {
    console.error('Update server error:', err);
    res.status(500).json({ error: 'Failed to update server' });
  }
}

export async function deleteServer(req, res) {
  try {
    const result = await query('DELETE FROM servers WHERE id = ?', [req.params.id]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Server not found' });
    }
    res.json({ message: 'Server deleted successfully' });
  } catch (err) {
    console.error('Delete server error:', err);
    res.status(500).json({ error: 'Failed to delete server' });
  }
}

export async function testConnection(req, res) {
  try {
    const { id } = req.params;
    const servers = await query('SELECT * FROM servers WHERE id = ?', [id]);

    if (servers.length === 0) {
      return res.status(404).json({ error: 'Server not found' });
    }

    const server = servers[0];
    const decryptedPassword = decrypt(server.password);

    const client = new ImapFlow({
      host: server.imap_host,
      port: server.imap_port,
      secure: server.security_type === 'SSL',
      auth: {
        user: server.username,
        pass: decryptedPassword
      },
      logger: false
    });

    try {
      await client.connect();
      await client.logout();
      res.json({ success: true, message: 'Connection successful' });
    } catch (connErr) {
      res.json({ success: false, message: `Connection failed: ${connErr.message}` });
    }
  } catch (err) {
    res.status(500).json({ error: 'Failed to test connection' });
  }
}
