import { useState } from 'react'
import { Users, Plus, Search, Edit3, Trash2, X, Building2, Mail, Globe } from 'lucide-react'
import { clients as initialClients } from '../data/mockData'

function Clients() {
  const [clientList, setClientList] = useState(initialClients)
  const [showModal, setShowModal] = useState(false)
  const [editClient, setEditClient] = useState(null)
  const [search, setSearch] = useState('')
  const [form, setForm] = useState({ name: '', domain: '', plan: 'Starter', status: 'Active' })

  const filtered = clientList.filter(c =>
    c.name.toLowerCase().includes(search.toLowerCase()) || c.domain.toLowerCase().includes(search.toLowerCase())
  )

  const openCreate = () => {
    setEditClient(null)
    setForm({ name: '', domain: '', plan: 'Starter', status: 'Active' })
    setShowModal(true)
  }

  const openEdit = (client) => {
    setEditClient(client)
    setForm({ name: client.name, domain: client.domain, plan: client.plan, status: client.status })
    setShowModal(true)
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (editClient) {
      setClientList(prev => prev.map(c =>
        c.id === editClient.id ? { ...c, ...form } : c
      ))
    } else {
      setClientList(prev => [...prev, {
        id: Date.now(),
        ...form,
        emails: 0,
        created: new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
      }])
    }
    setShowModal(false)
  }

  const handleDelete = (id) => {
    if (confirm('Delete this client? This will not remove their email accounts.')) {
      setClientList(prev => prev.filter(c => c.id !== id))
    }
  }

  const totalEmails = clientList.reduce((sum, c) => sum + c.emails, 0)

  return (
    <div>
      <div className="page-header">
        <h2>Clients</h2>
        <p>Manage client organizations and their email services</p>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div>
            <div className="stat-label">Total Clients</div>
            <div className="stat-value">{clientList.length}</div>
          </div>
          <div className="stat-icon purple"><Building2 size={24} /></div>
        </div>
        <div className="stat-card">
          <div>
            <div className="stat-label">Total Emails</div>
            <div className="stat-value">{totalEmails}</div>
          </div>
          <div className="stat-icon blue"><Mail size={24} /></div>
        </div>
        <div className="stat-card">
          <div>
            <div className="stat-label">Active Domains</div>
            <div className="stat-value">{clientList.filter(c => c.status === 'Active').length}</div>
          </div>
          <div className="stat-icon green"><Globe size={24} /></div>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <h3>All Clients</h3>
          <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
            <div className="search-bar">
              <Search size={16} />
              <input placeholder="Search clients..." value={search} onChange={e => setSearch(e.target.value)} />
            </div>
            <button className="btn btn-primary" onClick={openCreate}>
              <Plus size={16} /> Add Client
            </button>
          </div>
        </div>
        <div className="card-body">
          <table className="data-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Client</th>
                <th>Domain</th>
                <th>Emails</th>
                <th>Plan</th>
                <th>Status</th>
                <th>Created</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((client, i) => (
                <tr key={client.id}>
                  <td style={{ width: 50, color: 'var(--text-muted)' }}>{i + 1}</td>
                  <td style={{ fontWeight: 600 }}>{client.name}</td>
                  <td style={{ color: 'var(--accent-blue)' }}>{client.domain}</td>
                  <td>{client.emails}</td>
                  <td><span className="badge info">{client.plan}</span></td>
                  <td><span className={`badge ${client.status.toLowerCase()}`}>{client.status}</span></td>
                  <td style={{ color: 'var(--text-secondary)', fontSize: 13 }}>{client.created}</td>
                  <td>
                    <div className="actions-cell">
                      <button className="btn-icon" title="Edit" onClick={() => openEdit(client)}><Edit3 size={15} /></button>
                      <button className="btn-icon danger" title="Delete" onClick={() => handleDelete(client.id)}><Trash2 size={15} /></button>
                    </div>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr><td colSpan={8} className="empty-state"><Users size={40} /><p>No clients found</p></td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3>{editClient ? 'Edit Client' : 'Add New Client'}</h3>
              <button className="btn-icon" onClick={() => setShowModal(false)}><X size={18} /></button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                <div className="form-group">
                  <label>Organization Name</label>
                  <input required value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="e.g. Acme Corp" />
                </div>
                <div className="form-group">
                  <label>Primary Domain</label>
                  <input required value={form.domain} onChange={e => setForm({ ...form, domain: e.target.value })} placeholder="e.g. acme.com" />
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>Plan</label>
                    <select value={form.plan} onChange={e => setForm({ ...form, plan: e.target.value })}>
                      <option>Starter</option>
                      <option>Business</option>
                      <option>Enterprise</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label>Status</label>
                    <select value={form.status} onChange={e => setForm({ ...form, status: e.target.value })}>
                      <option>Active</option>
                      <option>Suspended</option>
                    </select>
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-outline" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">{editClient ? 'Save Changes' : 'Add Client'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default Clients
