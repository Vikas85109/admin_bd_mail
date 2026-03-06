import React, { useEffect, useState } from 'react';
import { Server, Globe, Mail, Inbox, ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';
import { useSocket } from '../hooks/useSocket';

export default function Dashboard() {
  const [stats, setStats] = useState({ servers: 0, domains: 0, accounts: 0, emails: 0 });
  const [recentLogs, setRecentLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const { joinDashboard, onSyncStatus, connected } = useSocket();

  useEffect(() => {
    fetchData();
    joinDashboard();
  }, []);

  useEffect(() => {
    const cleanup = onSyncStatus(() => {
      fetchData();
    });
    return cleanup;
  }, [onSyncStatus]);

  const fetchData = async () => {
    try {
      const [serversRes, domainsRes, accountsRes, logsRes] = await Promise.all([
        api.get('/servers'),
        api.get('/domains'),
        api.get('/email-accounts'),
        api.get('/sync-logs')
      ]);

      const totalEmails = accountsRes.data.reduce((sum, a) => sum + (a.email_count || 0), 0);

      setStats({
        servers: serversRes.data.length,
        domains: domainsRes.data.length,
        accounts: accountsRes.data.length,
        emails: totalEmails
      });

      setRecentLogs(logsRes.data.slice(0, 10));
    } catch (err) {
      console.error('Dashboard fetch error:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <>
        <div className="header"><h2>Dashboard</h2></div>
        <div className="page-content"><p>Loading...</p></div>
      </>
    );
  }

  return (
    <>
      <div className="header">
        <h2>Dashboard</h2>
        <div className="sync-indicator">
          <span className="dot" style={{ background: connected ? '#22c55e' : '#ef4444' }}></span>
          {connected ? 'Live' : 'Disconnected'}
        </div>
      </div>
      <div className="page-content">
        <div className="stats-grid">
          <div className="stat-card" onClick={() => navigate('/servers')} style={{ cursor: 'pointer' }}>
            <div className="stat-icon blue"><Server size={24} /></div>
            <div className="stat-info">
              <h4>{stats.servers}</h4>
              <p>Mail Servers</p>
            </div>
          </div>
          <div className="stat-card" onClick={() => navigate('/domains')} style={{ cursor: 'pointer' }}>
            <div className="stat-icon green"><Globe size={24} /></div>
            <div className="stat-info">
              <h4>{stats.domains}</h4>
              <p>Domains</p>
            </div>
          </div>
          <div className="stat-card" onClick={() => navigate('/email-accounts')} style={{ cursor: 'pointer' }}>
            <div className="stat-icon purple"><Mail size={24} /></div>
            <div className="stat-info">
              <h4>{stats.accounts}</h4>
              <p>Email Accounts</p>
            </div>
          </div>
          <div className="stat-card" onClick={() => navigate('/inbox')} style={{ cursor: 'pointer' }}>
            <div className="stat-icon orange"><Inbox size={24} /></div>
            <div className="stat-info">
              <h4>{stats.emails}</h4>
              <p>Total Emails</p>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <h3>Recent Sync Activity</h3>
            <button className="btn btn-sm btn-outline" onClick={() => navigate('/sync-logs')}>
              View All <ArrowRight size={14} />
            </button>
          </div>
          <table className="data-table">
            <thead>
              <tr>
                <th>Email Account</th>
                <th>Status</th>
                <th>Emails Fetched</th>
                <th>Time</th>
              </tr>
            </thead>
            <tbody>
              {recentLogs.length === 0 ? (
                <tr><td colSpan="4" style={{ textAlign: 'center', padding: '40px', color: '#64748b' }}>No sync activity yet</td></tr>
              ) : (
                recentLogs.map((log) => (
                  <tr key={log.id}>
                    <td>{log.email_address}</td>
                    <td>
                      <span className={`badge badge-${log.status === 'success' ? 'success' : log.status === 'failed' ? 'danger' : 'warning'}`}>
                        {log.status}
                      </span>
                    </td>
                    <td>{log.emails_fetched}</td>
                    <td>{new Date(log.started_at).toLocaleString()}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
