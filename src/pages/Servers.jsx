import { useState } from 'react'
import { Server, Plus, Search, Edit3, Trash2, X, Activity, Wifi, WifiOff, RefreshCw } from 'lucide-react'
import { servers as initialServers } from '../data/mockData'

function Servers() {
  const [serverList, setServerList] = useState(initialServers)
  const [showModal, setShowModal] = useState(false)
  const [editServer, setEditServer] = useState(null)
  const [search, setSearch] = useState('')
  const [form, setForm] = useState({ name: '', hostname: '', ip: '', type: 'SMTP/IMAP', status: 'Online' })

  const filtered = serverList.filter(s =>
    s.name.toLowerCase().includes(search.toLowerCase()) || s.hostname.toLowerCase().includes(search.toLowerCase())
  )

  const openCreate = () => {
    setEditServer(null)
    setForm({ name: '', hostname: '', ip: '', type: 'SMTP/IMAP', status: 'Online' })
    setShowModal(true)
  }

  const openEdit = (server) => {
    setEditServer(server)
    setForm({ name: server.name, hostname: server.hostname, ip: server.ip, type: server.type, status: server.status })
    setShowModal(true)
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (editServer) {
      setServerList(prev => prev.map(s =>
        s.id === editServer.id ? { ...s, ...form } : s
      ))
    } else {
      setServerList(prev => [...prev, {
        id: Date.now(),
        ...form,
        load: '0%',
        uptime: '100%',
      }])
    }
    setShowModal(false)
  }

  const handleDelete = (id) => {
    if (confirm('Remove this server from the panel?')) {
      setServerList(prev => prev.filter(s => s.id !== id))
    }
  }

  const getLoadColor = (load) => {
    const val = parseInt(load)
    if (val >= 80) return 'red'
    if (val >= 50) return 'orange'
    return 'green'
  }

  return (
    <div>
      <div className="page-header">
        <h2>Servers</h2>
        <p>Monitor and manage mail server infrastructure</p>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div>
            <div className="stat-label">Total Servers</div>
            <div className="stat-value">{serverList.length}</div>
          </div>
          <div className="stat-icon blue"><Server size={24} /></div>
        </div>
        <div className="stat-card">
          <div>
            <div className="stat-label">Online</div>
            <div className="stat-value">{serverList.filter(s => s.status === 'Online').length}</div>
          </div>
          <div className="stat-icon green"><Wifi size={24} /></div>
        </div>
        <div className="stat-card">
          <div>
            <div className="stat-label">Standby / Offline</div>
            <div className="stat-value">{serverList.filter(s => s.status !== 'Online').length}</div>
          </div>
          <div className="stat-icon orange"><WifiOff size={24} /></div>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <h3>Mail Servers</h3>
          <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
            <div className="search-bar">
              <Search size={16} />
              <input placeholder="Search servers..." value={search} onChange={e => setSearch(e.target.value)} />
            </div>
            <button className="btn btn-primary" onClick={openCreate}>
              <Plus size={16} /> Add Server
            </button>
          </div>
        </div>
        <div className="card-body">
          <table className="data-table">
            <thead>
              <tr>
                <th>Server</th>
                <th>Hostname</th>
                <th>IP Address</th>
                <th>Type</th>
                <th>Load</th>
                <th>Uptime</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(server => (
                <tr key={server.id}>
                  <td style={{ fontWeight: 600 }}>{server.name}</td>
                  <td style={{ fontSize: 13, fontFamily: 'monospace' }}>{server.hostname}</td>
                  <td style={{ fontSize: 13, fontFamily: 'monospace' }}>{server.ip}</td>
                  <td><span className="badge info">{server.type}</span></td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <div className="progress-bar">
                        <div className={`progress-fill ${getLoadColor(server.load)}`} style={{ width: server.load }} />
                      </div>
                      <span style={{ fontSize: 13, color: 'var(--text-secondary)' }}>{server.load}</span>
                    </div>
                  </td>
                  <td style={{ fontWeight: 600, color: 'var(--accent-green)' }}>{server.uptime}</td>
                  <td><span className={`badge ${server.status.toLowerCase()}`}>{server.status}</span></td>
                  <td>
                    <div className="actions-cell">
                      <button className="btn-icon" title="Edit" onClick={() => openEdit(server)}><Edit3 size={15} /></button>
                      <button className="btn-icon" title="Restart"><RefreshCw size={15} /></button>
                      <button className="btn-icon danger" title="Remove" onClick={() => handleDelete(server.id)}><Trash2 size={15} /></button>
                    </div>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr><td colSpan={8} className="empty-state"><Server size={40} /><p>No servers found</p></td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3>{editServer ? 'Edit Server' : 'Add New Server'}</h3>
              <button className="btn-icon" onClick={() => setShowModal(false)}><X size={18} /></button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                <div className="form-group">
                  <label>Server Name</label>
                  <input required value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="e.g. Mail Server 3" />
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>Hostname</label>
                    <input required value={form.hostname} onChange={e => setForm({ ...form, hostname: e.target.value })} placeholder="e.g. mx3.example.com" />
                  </div>
                  <div className="form-group">
                    <label>IP Address</label>
                    <input required value={form.ip} onChange={e => setForm({ ...form, ip: e.target.value })} placeholder="e.g. 103.21.58.105" />
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>Type</label>
                    <select value={form.type} onChange={e => setForm({ ...form, type: e.target.value })}>
                      <option>SMTP/IMAP</option>
                      <option>SMTP Only</option>
                      <option>IMAP Only</option>
                      <option>Backup SMTP</option>
                      <option>SpamAssassin</option>
                      <option>Relay</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label>Status</label>
                    <select value={form.status} onChange={e => setForm({ ...form, status: e.target.value })}>
                      <option>Online</option>
                      <option>Standby</option>
                      <option>Offline</option>
                    </select>
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-outline" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">{editServer ? 'Save Changes' : 'Add Server'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default Servers
