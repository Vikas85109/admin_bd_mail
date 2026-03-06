import { query } from '../config/db.js';

export async function getAllDomains(req, res) {
  try {
    const { server_id } = req.query;
    let sql = `
      SELECT d.*, s.name as server_name, COUNT(ea.id) as account_count
      FROM domains d
      JOIN servers s ON d.server_id = s.id
      LEFT JOIN email_accounts ea ON d.id = ea.domain_id
    `;
    const params = [];

    if (server_id) {
      sql += ' WHERE d.server_id = ?';
      params.push(server_id);
    }

    sql += ' GROUP BY d.id ORDER BY d.created_at DESC';

    const domains = await query(sql, params);
    res.json(domains);
  } catch (err) {
    console.error('Get domains error:', err);
    res.status(500).json({ error: 'Failed to fetch domains' });
  }
}

export async function getDomainById(req, res) {
  try {
    const domains = await query(`
      SELECT d.*, s.name as server_name
      FROM domains d
      JOIN servers s ON d.server_id = s.id
      WHERE d.id = ?
    `, [req.params.id]);

    if (domains.length === 0) {
      return res.status(404).json({ error: 'Domain not found' });
    }
    res.json(domains[0]);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch domain' });
  }
}

export async function createDomain(req, res) {
  try {
    const { server_id, domain_name } = req.body;

    if (!server_id || !domain_name) {
      return res.status(400).json({ error: 'Server ID and domain name are required' });
    }

    // Check server exists
    const servers = await query('SELECT id FROM servers WHERE id = ?', [server_id]);
    if (servers.length === 0) {
      return res.status(400).json({ error: 'Server not found' });
    }

    // Check domain uniqueness
    const existing = await query('SELECT id FROM domains WHERE domain_name = ?', [domain_name]);
    if (existing.length > 0) {
      return res.status(400).json({ error: 'Domain already exists' });
    }

    const result = await query(
      'INSERT INTO domains (server_id, domain_name) VALUES (?, ?)',
      [server_id, domain_name]
    );

    res.status(201).json({ id: result.insertId, message: 'Domain created successfully' });
  } catch (err) {
    console.error('Create domain error:', err);
    res.status(500).json({ error: 'Failed to create domain' });
  }
}

export async function updateDomain(req, res) {
  try {
    const { server_id, domain_name, is_active } = req.body;
    const { id } = req.params;

    const existing = await query('SELECT * FROM domains WHERE id = ?', [id]);
    if (existing.length === 0) {
      return res.status(404).json({ error: 'Domain not found' });
    }

    await query(
      'UPDATE domains SET server_id = ?, domain_name = ?, is_active = ? WHERE id = ?',
      [
        server_id || existing[0].server_id,
        domain_name || existing[0].domain_name,
        is_active !== undefined ? is_active : existing[0].is_active,
        id
      ]
    );

    res.json({ message: 'Domain updated successfully' });
  } catch (err) {
    console.error('Update domain error:', err);
    res.status(500).json({ error: 'Failed to update domain' });
  }
}

export async function deleteDomain(req, res) {
  try {
    const result = await query('DELETE FROM domains WHERE id = ?', [req.params.id]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Domain not found' });
    }
    res.json({ message: 'Domain deleted successfully' });
  } catch (err) {
    console.error('Delete domain error:', err);
    res.status(500).json({ error: 'Failed to delete domain' });
  }
}
