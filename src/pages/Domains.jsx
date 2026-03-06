import { useState } from 'react'
import {
  Globe, Plus, Search, Edit3, Trash2, X, Shield, ShieldCheck,
  ShieldAlert, Mail, Lock, ChevronDown, ChevronUp, FileText
} from 'lucide-react'
import { domains as initialDomains } from '../data/mockData'

function Domains() {
  const [domainList, setDomainList] = useState(initialDomains)
  const [showModal, setShowModal] = useState(false)
  const [showDnsModal, setShowDnsModal] = useState(false)
  const [editDomain, setEditDomain] = useState(null)
  const [selectedDomain, setSelectedDomain] = useState(null)
  const [expandedRow, setExpandedRow] = useState(null)
  const [search, setSearch] = useState('')
  const [form, setForm] = useState({ domain: '', mx: '', ssl: 'Valid', dkim: 'Enabled', spf: 'Pass', dmarc: 'Enabled' })
  const [dnsForm, setDnsForm] = useState({ type: 'MX', name: '', value: '', priority: '10', ttl: '3600' })

  const [dnsRecords, setDnsRecords] = useState({
    'bindassdealdigital.com': [
      { id: 1, type: 'MX', name: '@', value: 'mx1.bindassdealdigital.com', priority: '10', ttl: '3600' },
      { id: 2, type: 'MX', name: '@', value: 'mx2.bindassdealdigital.com', priority: '20', ttl: '3600' },
      { id: 3, type: 'TXT', name: '@', value: 'v=spf1 include:bindassdealdigital.com ~all', priority: '-', ttl: '3600' },
      { id: 4, type: 'TXT', name: '_dmarc', value: 'v=DMARC1; p=quarantine; rua=mailto:dmarc@bindassdealdigital.com', priority: '-', ttl: '3600' },
      { id: 5, type: 'CNAME', name: 'mail', value: 'mx1.bindassdealdigital.com', priority: '-', ttl: '3600' },
    ],
    'siavon.co.in': [
      { id: 1, type: 'MX', name: '@', value: 'mx1.bindassdealdigital.com', priority: '10', ttl: '3600' },
      { id: 2, type: 'TXT', name: '@', value: 'v=spf1 include:bindassdealdigital.com ~all', priority: '-', ttl: '3600' },
      { id: 3, type: 'TXT', name: '_dmarc', value: 'v=DMARC1; p=none; rua=mailto:dmarc@siavon.co.in', priority: '-', ttl: '3600' },
    ],
    'techvista.io': [
      { id: 1, type: 'MX', name: '@', value: 'mx2.bindassdealdigital.com', priority: '10', ttl: '3600' },
      { id: 2, type: 'TXT', name: '@', value: 'v=spf1 include:bindassdealdigital.com ~all', priority: '-', ttl: '3600' },
    ],
    'cloudninemedia.com': [
      { id: 1, type: 'MX', name: '@', value: 'mx2.bindassdealdigital.com', priority: '10', ttl: '3600' },
    ],
  })

  const filtered = domainList.filter(d => d.domain.toLowerCase().includes(search.toLowerCase()))

  const openCreate = () => {
    setEditDomain(null)
    setForm({ domain: '', mx: '', ssl: 'Valid', dkim: 'Enabled', spf: 'Pass', dmarc: 'Enabled' })
    setShowModal(true)
  }

  const openEdit = (domain) => {
    setEditDomain(domain)
    setForm({ domain: domain.domain, mx: domain.mx, ssl: domain.ssl, dkim: domain.dkim, spf: domain.spf, dmarc: domain.dmarc })
    setShowModal(true)
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (editDomain) {
      setDomainList(prev => prev.map(d =>
        d.id === editDomain.id ? { ...d, ...form } : d
      ))
    } else {
      const newDomain = {
        id: Date.now(),
        ...form,
        emails: 0,
        status: 'Active',
        created: new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
      }
      setDomainList(prev => [...prev, newDomain])
      setDnsRecords(prev => ({ ...prev, [form.domain]: [] }))
    }
    setShowModal(false)
  }

  const handleDelete = (id) => {
    if (confirm('Delete this domain? All associated email accounts will need to be reassigned.')) {
      const domain = domainList.find(d => d.id === id)
      setDomainList(prev => prev.filter(d => d.id !== id))
      if (domain) {
        const newRecords = { ...dnsRecords }
        delete newRecords[domain.domain]
        setDnsRecords(newRecords)
      }
    }
  }

  const openDnsManager = (domain) => {
    setSelectedDomain(domain)
    setDnsForm({ type: 'MX', name: '', value: '', priority: '10', ttl: '3600' })
    setShowDnsModal(true)
  }

  const addDnsRecord = (e) => {
    e.preventDefault()
    const domainName = selectedDomain.domain
    const newRecord = { id: Date.now(), ...dnsForm }
    setDnsRecords(prev => ({
      ...prev,
      [domainName]: [...(prev[domainName] || []), newRecord]
    }))
    setDnsForm({ type: 'MX', name: '', value: '', priority: '10', ttl: '3600' })
  }

  const deleteDnsRecord = (domainName, recordId) => {
    setDnsRecords(prev => ({
      ...prev,
      [domainName]: prev[domainName].filter(r => r.id !== recordId)
    }))
  }

  return (
    <div>
      <div className="page-header">
        <h2>Domains</h2>
        <p>Manage domains, DNS records, and email routing</p>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div>
            <div className="stat-label">Total Domains</div>
            <div className="stat-value">{domainList.length}</div>
          </div>
          <div className="stat-icon purple"><Globe size={24} /></div>
        </div>
        <div className="stat-card">
          <div>
            <div className="stat-label">SSL Valid</div>
            <div className="stat-value">{domainList.filter(d => d.ssl === 'Valid').length}</div>
          </div>
          <div className="stat-icon green"><Lock size={24} /></div>
        </div>
        <div className="stat-card">
          <div>
            <div className="stat-label">DKIM Enabled</div>
            <div className="stat-value">{domainList.filter(d => d.dkim === 'Enabled').length}</div>
          </div>
          <div className="stat-icon blue"><ShieldCheck size={24} /></div>
        </div>
        <div className="stat-card">
          <div>
            <div className="stat-label">Issues</div>
            <div className="stat-value">{domainList.filter(d => d.ssl === 'Expired' || d.spf === 'Fail').length}</div>
          </div>
          <div className="stat-icon red"><ShieldAlert size={24} /></div>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <h3>All Domains</h3>
          <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
            <div className="search-bar">
              <Search size={16} />
              <input placeholder="Search domains..." value={search} onChange={e => setSearch(e.target.value)} />
            </div>
            <button className="btn btn-primary" onClick={openCreate}>
              <Plus size={16} /> Add Domain
            </button>
          </div>
        </div>
        <div className="card-body">
          <table className="data-table">
            <thead>
              <tr>
                <th>Domain</th>
                <th>Emails</th>
                <th>MX Record</th>
                <th>SSL</th>
                <th>DKIM</th>
                <th>SPF</th>
                <th>DMARC</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(domain => (
                <tr key={domain.id}>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <Globe size={16} style={{ color: 'var(--accent-purple)' }} />
                      <span style={{ fontWeight: 600 }}>{domain.domain}</span>
                    </div>
                  </td>
                  <td>{domain.emails}</td>
                  <td style={{ fontSize: 13, fontFamily: 'monospace' }}>{domain.mx}</td>
                  <td><span className={`badge ${domain.ssl.toLowerCase()}`}>{domain.ssl}</span></td>
                  <td><span className={`badge ${domain.dkim.toLowerCase()}`}>{domain.dkim}</span></td>
                  <td><span className={`badge ${domain.spf.toLowerCase()}`}>{domain.spf}</span></td>
                  <td><span className={`badge ${domain.dmarc.toLowerCase()}`}>{domain.dmarc}</span></td>
                  <td><span className={`badge ${domain.status.toLowerCase()}`}>{domain.status}</span></td>
                  <td>
                    <div className="actions-cell">
                      <button className="btn-icon" title="DNS Records" onClick={() => openDnsManager(domain)}><FileText size={15} /></button>
                      <button className="btn-icon" title="Edit" onClick={() => openEdit(domain)}><Edit3 size={15} /></button>
                      <button className="btn-icon danger" title="Delete" onClick={() => handleDelete(domain.id)}><Trash2 size={15} /></button>
                    </div>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr><td colSpan={9} className="empty-state"><Globe size={40} /><p>No domains found</p></td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add/Edit Domain Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3>{editDomain ? 'Edit Domain' : 'Add New Domain'}</h3>
              <button className="btn-icon" onClick={() => setShowModal(false)}><X size={18} /></button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                <div className="form-group">
                  <label>Domain Name</label>
                  <input required value={form.domain} onChange={e => setForm({ ...form, domain: e.target.value })}
                    placeholder="e.g. example.com" disabled={!!editDomain} />
                </div>
                <div className="form-group">
                  <label>MX Server</label>
                  <input required value={form.mx} onChange={e => setForm({ ...form, mx: e.target.value })}
                    placeholder="e.g. mx1.bindassdealdigital.com" />
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>SSL Status</label>
                    <select value={form.ssl} onChange={e => setForm({ ...form, ssl: e.target.value })}>
                      <option>Valid</option>
                      <option>Expired</option>
                      <option>Pending</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label>DKIM</label>
                    <select value={form.dkim} onChange={e => setForm({ ...form, dkim: e.target.value })}>
                      <option>Enabled</option>
                      <option>Disabled</option>
                      <option>Pending</option>
                    </select>
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>SPF</label>
                    <select value={form.spf} onChange={e => setForm({ ...form, spf: e.target.value })}>
                      <option>Pass</option>
                      <option>Fail</option>
                      <option>Pending</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label>DMARC</label>
                    <select value={form.dmarc} onChange={e => setForm({ ...form, dmarc: e.target.value })}>
                      <option>Enabled</option>
                      <option>Disabled</option>
                      <option>Pending</option>
                    </select>
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-outline" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">{editDomain ? 'Save Changes' : 'Add Domain'}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* DNS Manager Modal */}
      {showDnsModal && selectedDomain && (
        <div className="modal-overlay" onClick={() => setShowDnsModal(false)}>
          <div className="modal" style={{ maxWidth: 720 }} onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3>DNS Records - {selectedDomain.domain}</h3>
              <button className="btn-icon" onClick={() => setShowDnsModal(false)}><X size={18} /></button>
            </div>
            <div className="modal-body">
              <form onSubmit={addDnsRecord} style={{ marginBottom: 20 }}>
                <p style={{ fontSize: 13, fontWeight: 600, marginBottom: 12, color: 'var(--text-secondary)' }}>Add New Record</p>
                <div style={{ display: 'grid', gridTemplateColumns: '100px 1fr 1fr 80px 80px auto', gap: 8, alignItems: 'end' }}>
                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label>Type</label>
                    <select value={dnsForm.type} onChange={e => setDnsForm({ ...dnsForm, type: e.target.value })} style={{ padding: '8px 6px', fontSize: 13 }}>
                      <option>MX</option>
                      <option>A</option>
                      <option>AAAA</option>
                      <option>CNAME</option>
                      <option>TXT</option>
                      <option>SRV</option>
                      <option>NS</option>
                    </select>
                  </div>
                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label>Name</label>
                    <input required value={dnsForm.name} onChange={e => setDnsForm({ ...dnsForm, name: e.target.value })}
                      placeholder="@ or subdomain" style={{ padding: '8px 10px', fontSize: 13 }} />
                  </div>
                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label>Value</label>
                    <input required value={dnsForm.value} onChange={e => setDnsForm({ ...dnsForm, value: e.target.value })}
                      placeholder="Record value" style={{ padding: '8px 10px', fontSize: 13 }} />
                  </div>
                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label>Priority</label>
                    <input value={dnsForm.priority} onChange={e => setDnsForm({ ...dnsForm, priority: e.target.value })}
                      placeholder="10" style={{ padding: '8px 10px', fontSize: 13 }} />
                  </div>
                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label>TTL</label>
                    <input value={dnsForm.ttl} onChange={e => setDnsForm({ ...dnsForm, ttl: e.target.value })}
                      placeholder="3600" style={{ padding: '8px 10px', fontSize: 13 }} />
                  </div>
                  <button type="submit" className="btn btn-primary btn-sm" style={{ height: 36 }}>
                    <Plus size={14} /> Add
                  </button>
                </div>
              </form>

              <table className="data-table" style={{ fontSize: 13 }}>
                <thead>
                  <tr>
                    <th>Type</th>
                    <th>Name</th>
                    <th>Value</th>
                    <th>Priority</th>
                    <th>TTL</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {(dnsRecords[selectedDomain.domain] || []).map(record => (
                    <tr key={record.id}>
                      <td><span className="badge info">{record.type}</span></td>
                      <td style={{ fontFamily: 'monospace' }}>{record.name}</td>
                      <td style={{ fontFamily: 'monospace', maxWidth: 250, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{record.value}</td>
                      <td>{record.priority}</td>
                      <td>{record.ttl}</td>
                      <td>
                        <button className="btn-icon danger" onClick={() => deleteDnsRecord(selectedDomain.domain, record.id)}>
                          <Trash2 size={14} />
                        </button>
                      </td>
                    </tr>
                  ))}
                  {(dnsRecords[selectedDomain.domain] || []).length === 0 && (
                    <tr><td colSpan={6} style={{ textAlign: 'center', padding: 24, color: 'var(--text-muted)' }}>No DNS records yet</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default Domains
