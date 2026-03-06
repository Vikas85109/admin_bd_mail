import React, { useEffect, useState } from 'react';
import { Plus, Edit2, Trash2, Wifi, WifiOff, Server } from 'lucide-react';
import api from '../api/axios';
import Modal from '../components/Modal';
import { toast } from '../components/Toast';

const emptyForm = {
  name: '', imap_host: '', smtp_host: '',
  imap_port: 993, smtp_port: 465,
  security_type: 'SSL', username: '', password: ''
};

export default function Servers() {
  const [servers, setServers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [testing, setTesting] = useState(null);

  useEffect(() => { fetchServers(); }, []);

  const fetchServers = async () => {
    try {
      const res = await api.get('/servers');
      setServers(res.data);
    } catch { toast('Failed to load servers', 'error'); }
    finally { setLoading(false); }
  };

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm);
    setShowModal(true);
  };

  const openEdit = (server) => {
    setEditing(server);
    setForm({
      name: server.name,
      imap_host: server.imap_host,
      smtp_host: server.smtp_host,
      imap_port: server.imap_port,
      smtp_port: server.smtp_port,
      security_type: server.security_type,
      username: server.username,
      password: ''
    });
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editing) {
        const payload = { ...form };
        if (!payload.password) delete payload.password;
        await api.put(`/servers/${editing.id}`, payload);
        toast('Server updated', 'success');
      } else {
        await api.post('/servers', form);
        toast('Server created', 'success');
      }
      setShowModal(false);
      fetchServers();
    } catch (err) {
      toast(err.response?.data?.error || 'Failed to save server', 'error');
    } finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this server? All associated domains and email accounts will also be deleted.')) return;
    try {
      await api.delete(`/servers/${id}`);
      toast('Server deleted', 'success');
      fetchServers();
    } catch { toast('Failed to delete server', 'error'); }
  };

  const handleTestConnection = async (id) => {
    setTesting(id);
    try {
      const res = await api.post(`/servers/${id}/test`);
      if (res.data.success) {
        toast('Connection successful!', 'success');
      } else {
        toast(res.data.message, 'error');
      }
    } catch { toast('Connection test failed', 'error'); }
    finally { setTesting(null); }
  };

  const updateForm = (field, value) => setForm((prev) => ({ ...prev, [field]: value }));

  return (
    <>
      <div className="header">
        <h2>Mail Servers</h2>
        <button className="btn btn-primary" onClick={openCreate}>
          <Plus size={18} /> Add Server
        </button>
      </div>

      <div className="page-content">
        <div className="card">
          <table className="data-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>IMAP Host</th>
                <th>SMTP Host</th>
                <th>Port (IMAP/SMTP)</th>
                <th>Security</th>
                <th>Domains</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan="8" style={{ textAlign: 'center', padding: '40px' }}>Loading...</td></tr>
              ) : servers.length === 0 ? (
                <tr><td colSpan="8">
                  <div className="empty-state">
                    <Server size={48} />
                    <h3>No servers yet</h3>
                    <p>Add your first mail server to get started</p>
                  </div>
                </td></tr>
              ) : (
                servers.map((s) => (
                  <tr key={s.id}>
                    <td><strong>{s.name}</strong></td>
                    <td>{s.imap_host}</td>
                    <td>{s.smtp_host}</td>
                    <td>{s.imap_port} / {s.smtp_port}</td>
                    <td><span className="badge badge-info">{s.security_type}</span></td>
                    <td>{s.domain_count}</td>
                    <td>
                      <span className={`status-dot ${s.is_active ? 'active' : 'inactive'}`}></span>
                      {s.is_active ? 'Active' : 'Inactive'}
                    </td>
                    <td>
                      <div className="btn-group">
                        <button className="btn-icon" title="Test Connection" onClick={() => handleTestConnection(s.id)} disabled={testing === s.id}>
                          {testing === s.id ? <WifiOff size={16} /> : <Wifi size={16} />}
                        </button>
                        <button className="btn-icon" title="Edit" onClick={() => openEdit(s)}>
                          <Edit2 size={16} />
                        </button>
                        <button className="btn-icon" title="Delete" onClick={() => handleDelete(s.id)} style={{ color: '#ef4444' }}>
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && (
        <Modal
          title={editing ? 'Edit Server' : 'Add Server'}
          onClose={() => setShowModal(false)}
          footer={
            <>
              <button className="btn btn-outline" onClick={() => setShowModal(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={handleSubmit} disabled={saving}>
                {saving ? 'Saving...' : editing ? 'Update' : 'Create'}
              </button>
            </>
          }
        >
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Server Name</label>
              <input className="form-control" value={form.name} onChange={(e) => updateForm('name', e.target.value)} placeholder="e.g., Main Server" required />
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>IMAP Host</label>
                <input className="form-control" value={form.imap_host} onChange={(e) => updateForm('imap_host', e.target.value)} placeholder="mail.example.com" required />
              </div>
              <div className="form-group">
                <label>SMTP Host</label>
                <input className="form-control" value={form.smtp_host} onChange={(e) => updateForm('smtp_host', e.target.value)} placeholder="smtp.example.com" required />
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>IMAP Port</label>
                <input type="number" className="form-control" value={form.imap_port} onChange={(e) => updateForm('imap_port', parseInt(e.target.value))} />
              </div>
              <div className="form-group">
                <label>SMTP Port</label>
                <input type="number" className="form-control" value={form.smtp_port} onChange={(e) => updateForm('smtp_port', parseInt(e.target.value))} />
              </div>
            </div>
            <div className="form-group">
              <label>Security Type</label>
              <select className="form-control" value={form.security_type} onChange={(e) => updateForm('security_type', e.target.value)}>
                <option value="SSL">SSL</option>
                <option value="TLS">TLS</option>
                <option value="NONE">None</option>
              </select>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>Username</label>
                <input className="form-control" value={form.username} onChange={(e) => updateForm('username', e.target.value)} placeholder="admin@example.com" required />
              </div>
              <div className="form-group">
                <label>Password {editing && '(leave blank to keep current)'}</label>
                <input type="password" className="form-control" value={form.password} onChange={(e) => updateForm('password', e.target.value)} placeholder="********" required={!editing} />
              </div>
            </div>
          </form>
        </Modal>
      )}
    </>
  );
}
