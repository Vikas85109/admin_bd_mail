import React, { useEffect, useState } from 'react';
import { Plus, Edit2, Trash2, Mail, ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';
import Modal from '../components/Modal';
import { toast } from '../components/Toast';

export default function EmailAccounts() {
  const [accounts, setAccounts] = useState([]);
  const [domains, setDomains] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ domain_id: '', email_prefix: '', display_name: '', password: '', quota_mb: 500 });
  const [saving, setSaving] = useState(false);
  const navigate = useNavigate();

  useEffect(() => { fetchData(); }, []);

  const fetchData = async () => {
    try {
      const [accountsRes, domainsRes] = await Promise.all([
        api.get('/email-accounts'),
        api.get('/domains')
      ]);
      setAccounts(accountsRes.data);
      setDomains(domainsRes.data);
    } catch { toast('Failed to load data', 'error'); }
    finally { setLoading(false); }
  };

  const openCreate = () => {
    setEditing(null);
    setForm({ domain_id: domains.length > 0 ? domains[0].id : '', email_prefix: '', display_name: '', password: '', quota_mb: 500 });
    setShowModal(true);
  };

  const openEdit = (account) => {
    setEditing(account);
    setForm({
      domain_id: account.domain_id,
      email_prefix: account.email_address.split('@')[0],
      display_name: account.display_name,
      password: '',
      quota_mb: account.quota_mb
    });
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editing) {
        const payload = { display_name: form.display_name, quota_mb: form.quota_mb };
        if (form.password) payload.password = form.password;
        await api.put(`/email-accounts/${editing.id}`, payload);
        toast('Account updated', 'success');
      } else {
        await api.post('/email-accounts', form);
        toast('Email account created', 'success');
      }
      setShowModal(false);
      fetchData();
    } catch (err) {
      toast(err.response?.data?.error || 'Failed to save account', 'error');
    } finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this email account? All emails will be permanently deleted.')) return;
    try {
      await api.delete(`/email-accounts/${id}`);
      toast('Account deleted', 'success');
      fetchData();
    } catch { toast('Failed to delete account', 'error'); }
  };

  const selectedDomain = domains.find(d => d.id === Number(form.domain_id));

  return (
    <>
      <div className="header">
        <h2>Email Accounts</h2>
        <button className="btn btn-primary" onClick={openCreate} disabled={domains.length === 0}>
          <Plus size={18} /> Create Account
        </button>
      </div>

      <div className="page-content">
        {domains.length === 0 && !loading && (
          <div className="card" style={{ marginBottom: '20px' }}>
            <div className="card-body" style={{ textAlign: 'center', color: '#f59e0b' }}>
              Please add a domain first before creating email accounts.
            </div>
          </div>
        )}

        <div className="card">
          <table className="data-table">
            <thead>
              <tr>
                <th>Email Address</th>
                <th>Display Name</th>
                <th>Domain</th>
                <th>Server</th>
                <th>Emails</th>
                <th>Last Synced</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan="8" style={{ textAlign: 'center', padding: '40px' }}>Loading...</td></tr>
              ) : accounts.length === 0 ? (
                <tr><td colSpan="8">
                  <div className="empty-state">
                    <Mail size={48} />
                    <h3>No email accounts yet</h3>
                    <p>Create your first email account to start receiving emails</p>
                  </div>
                </td></tr>
              ) : (
                accounts.map((a) => (
                  <tr key={a.id}>
                    <td><strong>{a.email_address}</strong></td>
                    <td>{a.display_name}</td>
                    <td><span className="badge badge-info">{a.domain_name}</span></td>
                    <td>{a.server_name}</td>
                    <td>{a.email_count || 0}</td>
                    <td>{a.last_synced_at ? new Date(a.last_synced_at).toLocaleString() : 'Never'}</td>
                    <td>
                      <span className={`status-dot ${a.is_active ? 'active' : 'inactive'}`}></span>
                      {a.is_active ? 'Active' : 'Inactive'}
                    </td>
                    <td>
                      <div className="btn-group">
                        <button className="btn-icon" title="View Inbox" onClick={() => navigate(`/inbox?account=${a.id}`)}>
                          <ArrowRight size={16} />
                        </button>
                        <button className="btn-icon" title="Edit" onClick={() => openEdit(a)}>
                          <Edit2 size={16} />
                        </button>
                        <button className="btn-icon" title="Delete" onClick={() => handleDelete(a.id)} style={{ color: '#ef4444' }}>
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
          title={editing ? 'Edit Email Account' : 'Create Email Account'}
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
            {!editing && (
              <>
                <div className="form-group">
                  <label>Domain</label>
                  <select className="form-control" value={form.domain_id} onChange={(e) => setForm(f => ({ ...f, domain_id: e.target.value }))} required>
                    <option value="">Select a domain</option>
                    {domains.map((d) => (
                      <option key={d.id} value={d.id}>{d.domain_name} (Server: {d.server_name})</option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label>Email Prefix</label>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <input
                      className="form-control"
                      value={form.email_prefix}
                      onChange={(e) => setForm(f => ({ ...f, email_prefix: e.target.value }))}
                      placeholder="user"
                      required
                      style={{ flex: 1 }}
                    />
                    <span style={{ color: '#64748b', fontSize: '14px', whiteSpace: 'nowrap' }}>
                      @{selectedDomain ? selectedDomain.domain_name : 'domain.com'}
                    </span>
                  </div>
                </div>
                {selectedDomain && (
                  <div className="form-group">
                    <label>Mapped Server</label>
                    <input className="form-control" value={selectedDomain.server_name} disabled style={{ background: '#f1f5f9' }} />
                  </div>
                )}
              </>
            )}
            <div className="form-group">
              <label>Display Name</label>
              <input className="form-control" value={form.display_name} onChange={(e) => setForm(f => ({ ...f, display_name: e.target.value }))} placeholder="John Doe" />
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>Password {editing && '(leave blank to keep current)'}</label>
                <input type="password" className="form-control" value={form.password} onChange={(e) => setForm(f => ({ ...f, password: e.target.value }))} placeholder="********" required={!editing} />
              </div>
              <div className="form-group">
                <label>Quota (MB)</label>
                <input type="number" className="form-control" value={form.quota_mb} onChange={(e) => setForm(f => ({ ...f, quota_mb: parseInt(e.target.value) }))} />
              </div>
            </div>
          </form>
        </Modal>
      )}
    </>
  );
}
