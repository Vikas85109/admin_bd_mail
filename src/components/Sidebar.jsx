import React from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Server, Globe, Mail, Inbox, ScrollText, LogOut } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const navItems = [
  { to: '/', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/servers', icon: Server, label: 'Servers' },
  { to: '/domains', icon: Globe, label: 'Domains' },
  { to: '/email-accounts', icon: Mail, label: 'Email Accounts' },
  { to: '/inbox', icon: Inbox, label: 'Inbox' },
  { to: '/sync-logs', icon: ScrollText, label: 'Sync Logs' },
];

export default function Sidebar() {
  const { logout } = useAuth();

  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <h1>BDD Mail</h1>
        <span>Admin Panel</span>
      </div>
      <nav className="sidebar-nav">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === '/'}
            className={({ isActive }) => isActive ? 'active' : ''}
          >
            <item.icon />
            {item.label}
          </NavLink>
        ))}
      </nav>
      <div style={{ padding: '12px' }}>
        <button className="btn btn-outline" style={{ width: '100%', color: '#94a3b8', borderColor: 'rgba(255,255,255,0.1)' }} onClick={logout}>
          <LogOut size={18} />
          Logout
        </button>
      </div>
    </aside>
  );
}
