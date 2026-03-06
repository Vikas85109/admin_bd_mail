import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import Layout from './components/Layout';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Servers from './pages/Servers';
import Domains from './pages/Domains';
import EmailAccounts from './pages/EmailAccounts';
import Inbox from './pages/Inbox';
import SyncLogs from './pages/SyncLogs';
import ToastContainer from './components/Toast';

function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return null;
  if (!user) return <Navigate to="/login" replace />;
  return children;
}

export default function App() {
  return (
    <>
      <ToastContainer />
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route
          element={
            <ProtectedRoute>
              <Layout />
            </ProtectedRoute>
          }
        >
          <Route path="/" element={<Dashboard />} />
          <Route path="/servers" element={<Servers />} />
          <Route path="/domains" element={<Domains />} />
          <Route path="/email-accounts" element={<EmailAccounts />} />
          <Route path="/inbox" element={<Inbox />} />
          <Route path="/sync-logs" element={<SyncLogs />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
}
