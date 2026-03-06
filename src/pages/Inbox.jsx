import React, { useEffect, useState, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Star, ArrowLeft, Search, RefreshCw, Inbox as InboxIcon, Trash2 } from 'lucide-react';
import api from '../api/axios';
import { useSocket } from '../hooks/useSocket';
import { toast } from '../components/Toast';

export default function Inbox() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [accounts, setAccounts] = useState([]);
  const [selectedAccount, setSelectedAccount] = useState(searchParams.get('account') || '');
  const [emails, setEmails] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [selectedEmail, setSelectedEmail] = useState(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const { joinAccount, leaveAccount, onNewEmail, connected } = useSocket();

  useEffect(() => {
    api.get('/email-accounts').then((res) => {
      setAccounts(res.data);
      if (!selectedAccount && res.data.length > 0) {
        setSelectedAccount(String(res.data[0].id));
      }
      setLoading(false);
    });
  }, []);

  const fetchEmails = useCallback(async (page = 1) => {
    if (!selectedAccount) return;
    try {
      const res = await api.get('/emails', {
        params: { account_id: selectedAccount, folder: 'INBOX', page, limit: 50, search: search || undefined }
      });
      setEmails(res.data.emails);
      setPagination(res.data.pagination);
    } catch {
      toast('Failed to load emails', 'error');
    }
  }, [selectedAccount, search]);

  useEffect(() => {
    if (selectedAccount) {
      fetchEmails();
      joinAccount(selectedAccount);
      setSearchParams({ account: selectedAccount });
    }
    return () => {
      if (selectedAccount) leaveAccount(selectedAccount);
    };
  }, [selectedAccount]);

  // Real-time new email listener
  useEffect(() => {
    const cleanup = onNewEmail((emailData) => {
      if (String(emailData.account_id) === String(selectedAccount)) {
        setEmails((prev) => [emailData, ...prev]);
        setPagination((prev) => ({ ...prev, total: prev.total + 1 }));
        toast(`New email: ${emailData.subject}`, 'info');
      }
    });
    return cleanup;
  }, [onNewEmail, selectedAccount]);

  const handleAccountChange = (accountId) => {
    if (selectedAccount) leaveAccount(selectedAccount);
    setSelectedAccount(accountId);
    setSelectedEmail(null);
    setSearch('');
  };

  const openEmail = async (emailId) => {
    try {
      const res = await api.get(`/emails/${emailId}`);
      setSelectedEmail(res.data);
      // Mark as read in list
      setEmails((prev) => prev.map((e) => e.id === emailId ? { ...e, is_read: true } : e));
    } catch {
      toast('Failed to load email', 'error');
    }
  };

  const toggleStar = async (e, emailId) => {
    e.stopPropagation();
    try {
      await api.put(`/emails/${emailId}/star`);
      setEmails((prev) => prev.map((em) => em.id === emailId ? { ...em, is_starred: !em.is_starred } : em));
    } catch { /* ignore */ }
  };

  const deleteEmail = async (emailId) => {
    if (!confirm('Delete this email?')) return;
    try {
      await api.delete(`/emails/${emailId}`);
      setEmails((prev) => prev.filter((e) => e.id !== emailId));
      setSelectedEmail(null);
      toast('Email deleted', 'success');
    } catch { toast('Failed to delete', 'error'); }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    fetchEmails(1);
  };

  const formatDate = (dateStr) => {
    const d = new Date(dateStr);
    const now = new Date();
    const isToday = d.toDateString() === now.toDateString();
    return isToday ? d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : d.toLocaleDateString();
  };

  // Email detail view
  if (selectedEmail) {
    return (
      <>
        <div className="header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <button className="btn-icon" onClick={() => setSelectedEmail(null)}>
              <ArrowLeft size={20} />
            </button>
            <h2 style={{ fontSize: '16px' }}>Back to Inbox</h2>
          </div>
          <button className="btn btn-danger btn-sm" onClick={() => deleteEmail(selectedEmail.id)}>
            <Trash2 size={16} /> Delete
          </button>
        </div>
        <div className="email-detail">
          <div className="email-detail-header">
            <h2>{selectedEmail.subject}</h2>
            <div className="email-detail-meta">
              <span><strong>From:</strong> {selectedEmail.from_name || selectedEmail.from_address} &lt;{selectedEmail.from_address}&gt;</span>
              <span><strong>To:</strong> {selectedEmail.to_address}</span>
              {selectedEmail.cc_address && <span><strong>CC:</strong> {selectedEmail.cc_address}</span>}
              <span><strong>Date:</strong> {new Date(selectedEmail.received_at).toLocaleString()}</span>
            </div>
            {selectedEmail.attachments && selectedEmail.attachments.length > 0 && (
              <div style={{ marginTop: '12px' }}>
                <strong style={{ fontSize: '13px' }}>Attachments:</strong>
                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginTop: '6px' }}>
                  {selectedEmail.attachments.map((att) => (
                    <span key={att.id} className="badge badge-info">{att.filename} ({(att.size_bytes / 1024).toFixed(1)}KB)</span>
                  ))}
                </div>
              </div>
            )}
          </div>
          <div className="email-detail-body">
            {selectedEmail.body_html ? (
              <div dangerouslySetInnerHTML={{ __html: selectedEmail.body_html }} />
            ) : (
              <pre style={{ whiteSpace: 'pre-wrap', fontFamily: 'inherit' }}>{selectedEmail.body_text}</pre>
            )}
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <div className="header">
        <h2>Inbox</h2>
        <div className="sync-indicator">
          <span className="dot" style={{ background: connected ? '#22c55e' : '#ef4444' }}></span>
          {connected ? 'Live sync active' : 'Disconnected'}
        </div>
      </div>

      <div className="page-content">
        <div className="toolbar">
          <div className="account-selector">
            <select className="form-control" value={selectedAccount} onChange={(e) => handleAccountChange(e.target.value)}>
              <option value="">Select an email account</option>
              {accounts.map((a) => (
                <option key={a.id} value={a.id}>{a.email_address}</option>
              ))}
            </select>
            <button className="btn btn-outline btn-sm" onClick={() => fetchEmails()} title="Refresh">
              <RefreshCw size={16} />
            </button>
          </div>
          <form onSubmit={handleSearch} className="search-box">
            <Search />
            <input
              className="form-control"
              placeholder="Search emails..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{ paddingLeft: '36px', width: '280px' }}
            />
          </form>
        </div>

        <div className="card">
          {!selectedAccount ? (
            <div className="empty-state">
              <InboxIcon size={48} />
              <h3>Select an email account</h3>
              <p>Choose an account from the dropdown to view emails</p>
            </div>
          ) : emails.length === 0 ? (
            <div className="empty-state">
              <InboxIcon size={48} />
              <h3>No emails found</h3>
              <p>{search ? 'Try a different search term' : 'Emails will appear here when synced from the server'}</p>
            </div>
          ) : (
            <>
              <ul className="email-list">
                {emails.map((email) => (
                  <li
                    key={email.id}
                    className={`email-item ${!email.is_read ? 'unread' : ''}`}
                    onClick={() => openEmail(email.id)}
                  >
                    <button className={`email-star ${email.is_starred ? 'starred' : ''}`} onClick={(e) => toggleStar(e, email.id)}>
                      <Star size={16} fill={email.is_starred ? '#f59e0b' : 'none'} />
                    </button>
                    <span className="email-from">{email.from_name || email.from_address}</span>
                    <span className="email-subject">
                      {email.subject}
                      {email.has_attachments && <span style={{ marginLeft: '6px', opacity: 0.5 }}>📎</span>}
                    </span>
                    <span className="email-date">{formatDate(email.received_at)}</span>
                  </li>
                ))}
              </ul>

              {pagination.totalPages > 1 && (
                <div className="pagination">
                  <button disabled={pagination.page <= 1} onClick={() => fetchEmails(pagination.page - 1)}>Previous</button>
                  <span style={{ fontSize: '13px', color: '#64748b' }}>
                    Page {pagination.page} of {pagination.totalPages} ({pagination.total} emails)
                  </span>
                  <button disabled={pagination.page >= pagination.totalPages} onClick={() => fetchEmails(pagination.page + 1)}>Next</button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </>
  );
}
