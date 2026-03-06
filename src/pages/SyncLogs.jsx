import React, { useEffect, useState } from 'react';
import { RefreshCw, ScrollText } from 'lucide-react';
import api from '../api/axios';
import { toast } from '../components/Toast';

export default function SyncLogs() {
  const [logs, setLogs] = useState([]);
  const [accounts, setAccounts] = useState([]);
  const [filter, setFilter] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => { fetchData(); }, []);

  const fetchData = async () => {
    try {
      const [logsRes, accountsRes] = await Promise.all([
        api.get('/sync-logs', { params: filter ? { account_id: filter } : {} }),
        api.get('/email-accounts')
      ]);
      setLogs(logsRes.data);
      setAccounts(accountsRes.data);
    } catch { toast('Failed to load sync logs', 'error'); }
    finally { setLoading(false); }
  };

  const handleFilter = (accountId) => {
    setFilter(accountId);
    setLoading(true);
    const params = accountId ? { account_id: accountId } : {};
    api.get('/sync-logs', { params }).then((res) => {
      setLogs(res.data);
    }).finally(() => setLoading(false));
  };

  return (
    <>
      <div className="header">
        <h2>Sync Logs</h2>
        <button className="btn btn-outline" onClick={fetchData}>
          <RefreshCw size={16} /> Refresh
        </button>
      </div>

      <div className="page-content">
        <div className="toolbar">
          <select className="form-control" value={filter} onChange={(e) => handleFilter(e.target.value)} style={{ maxWidth: '300px' }}>
            <option value="">All Accounts</option>
            {accounts.map((a) => (
              <option key={a.id} value={a.id}>{a.email_address}</option>
            ))}
          </select>
        </div>

        <div className="card">
          <table className="data-table">
            <thead>
              <tr>
                <th>Account</th>
                <th>Status</th>
                <th>Emails Fetched</th>
                <th>Error</th>
                <th>Started</th>
                <th>Finished</th>
                <th>Duration</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan="7" style={{ textAlign: 'center', padding: '40px' }}>Loading...</td></tr>
              ) : logs.length === 0 ? (
                <tr><td colSpan="7">
                  <div className="empty-state">
                    <ScrollText size={48} />
                    <h3>No sync logs yet</h3>
                    <p>Sync logs will appear here once the IMAP sync starts running</p>
                  </div>
                </td></tr>
              ) : (
                logs.map((log) => {
                  const duration = log.finished_at && log.started_at
                    ? ((new Date(log.finished_at) - new Date(log.started_at)) / 1000).toFixed(1) + 's'
                    : '-';

                  return (
                    <tr key={log.id}>
                      <td>{log.email_address}</td>
                      <td>
                        <span className={`badge badge-${log.status === 'success' ? 'success' : log.status === 'failed' ? 'danger' : 'warning'}`}>
                          {log.status}
                        </span>
                      </td>
                      <td>{log.emails_fetched}</td>
                      <td style={{ maxWidth: '250px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {log.error_message || '-'}
                      </td>
                      <td>{new Date(log.started_at).toLocaleString()}</td>
                      <td>{log.finished_at ? new Date(log.finished_at).toLocaleString() : '-'}</td>
                      <td>{duration}</td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
