import React, { useEffect, useState } from 'react';
import { Plus, Edit2, Trash2, Globe } from 'lucide-react';
import api from '../api/axios';
import Modal from '../components/Modal';
import { toast } from '../components/Toast';

export default function Domains() {
  const [domains, setDomains] = useState([]);
  const [servers, setServers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ server_id: '', domain_name: '' });
  const [saving, setSaving] = useState(false);

  useEffect(() => { fetchData(); }, []);

  const fetchData = async () => {
    try {
      const [domainsRes, serversRes] = await Promise.all([
        api.get('/domains'),
        api.get('/servers')
      ]);
      setDomains(domainsRes.data);
      setServers(serversRes.data);
    } catch { toast('Failed to load data', 'error'); }
    finally { setLoading(false); }
  };

  const openCreate = () => {
    setEditing(null);
    setForm({ server_id: servers.length > 0 ? servers[0].id : '', domain_name: '' });
    setShowModal(true);
  };

  const openEdit = (domain) => {
    setEditing(domain);
    setForm({ server_id: domain.server_id, domain_name: domain.domain_name });
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editing) {
        await api.put(`/domains/${editing.id}`, form);
        toast('Domain updated', 'success');
      } else {
        await api.post('/domains', form);
        toast('Domain created', 'success');
      }
      setShowModal(false);
      fetchData();
    } catch (err) {
      toast(err.response?.data?.error || 'Failed to save domain', 'error');
    } finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this domain? All associated email accounts will also be deleted.')) return;
    try {
      await api.delete(`/domains/${id}`);
      toast('Domain deleted', 'success');
      fetchData();
    } catch { toast('Failed to delete domain', 'error'); }
  };

  return (
    <>
      <div className="header">
        <h2>Domains</h2>
        <button className="btn btn-primary" onClick={openCreate} disabled={servers.length === 0}>
          <Plus size={18} /> Add Domain
        </button>
      </div>

      <div className="page-content">
        {servers.length === 0 && !loading && (
          <div className="card" style={{ marginBottom: '20px' }}>
            <div className="card-body" style={{ textAlign: 'center', color: '#f59e0b' }}>
              Please add a mail server first before creating domains.
            </div>
          </div>
        )}

        <div className="card">
          <table className="data-table">
            <thead>
              <tr>
                <th>Domain Name</th>
                <th>Server</th>
                <th>Email Accounts</th>
                <th>Status</th>
                <th>Created</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan="6" style={{ textAlign: 'center', padding: '40px' }}>Loading...</td></tr>
              ) : domains.length === 0 ? (
                <tr><td colSpan="6">
                  <div className="empty-state">
                    <Globe size={48} />
                    <h3>No domains yet</h3>
                    <p>Add your first domain to start managing emails</p>
                  </div>
                </td></tr>
              ) : (
                domains.map((d) => (
                  <tr key={d.id}>
                    <td><strong>{d.domain_name}</strong></td>
                    <td><span className="badge badge-info">{d.server_name}</span></td>
                    <td>{d.account_count}</td>
                    <td>
                      <span className={`status-dot ${d.is_active ? 'active' : 'inactive'}`}></span>
                      {d.is_active ? 'Active' : 'Inactive'}
                    </td>
                    <td>{new Date(d.created_at).toLocaleDateString()}</td>
                    <td>
                      <div className="btn-group">
                        <button className="btn-icon" title="Edit" onClick={() => openEdit(d)}>
                          <Edit2 size={16} />
                        </button>
                        <button className="btn-icon" title="Delete" onClick={() => handleDelete(d.id)} style={{ color: '#ef4444' }}>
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
          title={editing ? 'Edit Domain' : 'Add Domain'}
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
              <label>Server</label>
              <select className="form-control" value={form.server_id} onChange={(e) => setForm(f => ({ ...f, server_id: e.target.value }))} required>
                <option value="">Select a server</option>
                {servers.map((s) => (
                  <option key={s.id} value={s.id}>{s.name} ({s.imap_host})</option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label>Domain Name</label>
              <input className="form-control" value={form.domain_name} onChange={(e) => setForm(f => ({ ...f, domain_name: e.target.value }))} placeholder="example.com" required />
            </div>
          </form>
        </Modal>
      )}
    </>
  );
}
