import { Users, UserCheck, UserX, Mail, Globe, Server } from 'lucide-react'
import { emailAccounts, domains, servers } from '../data/mockData'

const avatarColors = ['blue', 'green', 'purple', 'orange', 'red']

function Dashboard() {
  const totalUsers = emailAccounts.length
  const activeUsers = emailAccounts.filter(e => e.status === 'Active').length
  const suspendedUsers = totalUsers - activeUsers

  return (
    <div>
      <div className="page-header">
        <h2>Dashboard</h2>
        <p>Welcome to FileShare Admin Panel</p>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div>
            <div className="stat-label">Total Users</div>
            <div className="stat-value">{totalUsers}</div>
          </div>
          <div className="stat-icon blue"><Users size={24} /></div>
        </div>
        <div className="stat-card">
          <div>
            <div className="stat-label">Active Users</div>
            <div className="stat-value">{activeUsers}</div>
          </div>
          <div className="stat-icon green"><UserCheck size={24} /></div>
        </div>
        <div className="stat-card">
          <div>
            <div className="stat-label">Suspended Users</div>
            <div className="stat-value">{suspendedUsers}</div>
          </div>
          <div className="stat-icon red"><UserX size={24} /></div>
        </div>
        <div className="stat-card">
          <div>
            <div className="stat-label">Total Domains</div>
            <div className="stat-value">{domains.length}</div>
          </div>
          <div className="stat-icon purple"><Globe size={24} /></div>
        </div>
        <div className="stat-card">
          <div>
            <div className="stat-label">Mail Servers</div>
            <div className="stat-value">{servers.length}</div>
          </div>
          <div className="stat-icon orange"><Server size={24} /></div>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <h3>Email Accounts</h3>
          <span style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
            Showing {emailAccounts.length} accounts
          </span>
        </div>
        <div className="card-body">
          <table className="data-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Account</th>
                <th>Status</th>
                <th>Joined</th>
              </tr>
            </thead>
            <tbody>
              {emailAccounts.map((account, i) => (
                <tr key={account.id}>
                  <td style={{ width: 50, color: 'var(--text-muted)' }}>{i + 1}</td>
                  <td>
                    <div className="user-info">
                      <div className={`avatar ${avatarColors[i % avatarColors.length]}`}>
                        {account.avatar}
                      </div>
                      <div className="user-details">
                        <div className="name">{account.name}</div>
                        <div className="email">{account.email}</div>
                      </div>
                    </div>
                  </td>
                  <td><span className={`badge ${account.status.toLowerCase()}`}>{account.status}</span></td>
                  <td style={{ color: 'var(--text-secondary)', fontSize: '13px' }}>Joined: {account.joined}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

export default Dashboard
