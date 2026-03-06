import { useState } from 'react'
import { Mail, Plus, Search, Edit3, Trash2, X, Shield, Send, ArrowUpDown } from 'lucide-react'
import { emailAccounts as initialAccounts, domains } from '../data/mockData'

const avatarColors = ['blue', 'green', 'purple', 'orange', 'red']

function Emails() {
  const [accounts, setAccounts] = useState(initialAccounts)
  const [showModal, setShowModal] = useState(false)
  const [editAccount, setEditAccount] = useState(null)
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('all')
  const [form, setForm] = useState({ name: '', email: '', domain: domains[0]?.domain || '', quota: '5', password: '', status: 'Active' })

  const filteredAccounts = accounts.filter(a => {
    const matchSearch = a.name.toLowerCase().includes(search.toLowerCase()) || a.email.toLowerCase().includes(search.toLowerCase())
    const matchFilter = filter === 'all' || a.status.toLowerCase() === filter
    return matchSearch && matchFilter
  })

  const openCreate = () => {
    setEditAccount(null)
    setForm({ name: '', email: '', domain: domains[0]?.domain || '', quota: '5', password: '', status: 'Active' })
    setShowModal(true)
  }

  const openEdit = (account) => {
    setEditAccount(account)
    const [localPart, domainPart] = account.email.split('@')
    setForm({
      name: account.name,
      email: localPart,
      domain: domainPart,
      quota: account.quota.replace(' GB', ''),
      password: '',
      status: account.status,
    })
    setShowModal(true)
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (editAccount) {
      setAccounts(prev => prev.map(a =>
        a.id === editAccount.id
          ? { ...a, name: form.name, email: `${form.email}@${form.domain}`, quota: `${form.quota} GB`, status: form.status }
          : a
      ))
    } else {
      const newAccount = {
        id: Date.now(),
        name: form.name,
        email: `${form.email}@${form.domain}`,
        status: form.status,
        joined: new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
        avatar: form.name.charAt(0).toUpperCase(),
        quota: `${form.quota} GB`,
        used: '0 GB',
      }
      setAccounts(prev => [newAccount, ...prev])
    }
    setShowModal(false)
  }

  const handleDelete = (id) => {
    if (confirm('Are you sure you want to delete this email account?')) {
      setAccounts(prev => prev.filter(a => a.id !== id))
    }
  }

  const toggleStatus = (id) => {
    setAccounts(prev => prev.map(a =>
      a.id === id ? { ...a, status: a.status === 'Active' ? 'Suspended' : 'Active' } : a
    ))
  }

  const getQuotaPercent = (used, total) => {
    const u = parseFloat(used)
    const t = parseFloat(total)
    return Math.round((u / t) * 100)
  }

  const getQuotaColor = (percent) => {
    if (percent >= 80) return 'red'
    if (percent >= 50) return 'orange'
    return 'green'
  }

  return (
    <div>
      <div className="page-header">
        <h2>Email Accounts</h2>
        <p>Create and manage email accounts across all domains</p>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div>
            <div className="stat-label">Total Accounts</div>
            <div className="stat-value">{accounts.length}</div>
          </div>
          <div className="stat-icon blue"><Mail size={24} /></div>
        </div>
        <div className="stat-card">
          <div>
            <div className="stat-label">Active</div>
            <div className="stat-value">{accounts.filter(a => a.status === 'Active').length}</div>
          </div>
          <div className="stat-icon green"><Shield size={24} /></div>
        </div>
        <div className="stat-card">
          <div>
            <div className="stat-label">Suspended</div>
            <div className="stat-value">{accounts.filter(a => a.status === 'Suspended').length}</div>
          </div>
          <div className="stat-icon red"><X size={24} /></div>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
            <h3>All Email Accounts</h3>
            <div className="filter-tabs">
              {['all', 'active', 'suspended'].map(f => (
                <button key={f} className={`filter-tab ${filter === f ? 'active' : ''}`} onClick={() => setFilter(f)}>
                  {f.charAt(0).toUpperCase() + f.slice(1)}
                </button>
              ))}
            </div>
          </div>
          <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
            <div className="search-bar">
              <Search size={16} />
              <input placeholder="Search accounts..." value={search} onChange={e => setSearch(e.target.value)} />
            </div>
            <button className="btn btn-primary" onClick={openCreate}>
              <Plus size={16} /> Create Account
            </button>
          </div>
        </div>
        <div className="card-body">
          <table className="data-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Account</th>
                <th>Quota Usage</th>
                <th>Status</th>
                <th>Created</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredAccounts.map((account, i) => {
                const percent = getQuotaPercent(account.used, account.quota)
                return (
                  <tr key={account.id}>
                    <td style={{ width: 50, color: 'var(--text-muted)' }}>{i + 1}</td>
                    <td>
                      <div className="user-info">
                        <div className={`avatar ${avatarColors[i % avatarColors.length]}`}>{account.avatar}</div>
                        <div className="user-details">
                          <div className="name">{account.name}</div>
                          <div className="email">{account.email}</div>
                        </div>
                      </div>
                    </td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <div className="progress-bar">
                          <div className={`progress-fill ${getQuotaColor(percent)}`} style={{ width: `${percent}%` }} />
                        </div>
                        <span style={{ fontSize: 13, color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>
                          {account.used} / {account.quota}
                        </span>
                      </div>
                    </td>
                    <td><span className={`badge ${account.status.toLowerCase()}`}>{account.status}</span></td>
                    <td style={{ color: 'var(--text-secondary)', fontSize: 13 }}>{account.joined}</td>
                    <td>
                      <div className="actions-cell">
                        <button className="btn-icon" title="Edit" onClick={() => openEdit(account)}><Edit3 size={15} /></button>
                        <button className="btn-icon" title={account.status === 'Active' ? 'Suspend' : 'Activate'} onClick={() => toggleStatus(account.id)}>
                          <ArrowUpDown size={15} />
                        </button>
                        <button className="btn-icon danger" title="Delete" onClick={() => handleDelete(account.id)}><Trash2 size={15} /></button>
                      </div>
                    </td>
                  </tr>
                )
              })}
              {filteredAccounts.length === 0 && (
                <tr><td colSpan={6} className="empty-state"><Mail size={40} /><p>No email accounts found</p></td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3>{editAccount ? 'Edit Email Account' : 'Create Email Account'}</h3>
              <button className="btn-icon" onClick={() => setShowModal(false)}><X size={18} /></button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                <div className="form-group">
                  <label>Display Name</label>
                  <input required value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="e.g. John Doe" />
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>Email Address</label>
                    <input required value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} placeholder="username" />
                  </div>
                  <div className="form-group">
                    <label>Domain</label>
                    <select value={form.domain} onChange={e => setForm({ ...form, domain: e.target.value })}>
                      {domains.map(d => <option key={d.id} value={d.domain}>{d.domain}</option>)}
                    </select>
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>Mailbox Quota (GB)</label>
                    <select value={form.quota} onChange={e => setForm({ ...form, quota: e.target.value })}>
                      <option value="1">1 GB</option>
                      <option value="2">2 GB</option>
                      <option value="5">5 GB</option>
                      <option value="10">10 GB</option>
                      <option value="15">15 GB</option>
                      <option value="25">25 GB</option>
                      <option value="50">50 GB</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label>Status</label>
                    <select value={form.status} onChange={e => setForm({ ...form, status: e.target.value })}>
                      <option value="Active">Active</option>
                      <option value="Suspended">Suspended</option>
                    </select>
                  </div>
                </div>
                <div className="form-group">
                  <label>{editAccount ? 'New Password (leave blank to keep)' : 'Password'}</label>
                  <input type="password" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })}
                    required={!editAccount} placeholder="Minimum 8 characters" minLength={editAccount ? 0 : 8} />
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-outline" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">
                  <Send size={16} /> {editAccount ? 'Update Account' : 'Create Account'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default Emails
