import { Routes, Route, Navigate } from 'react-router-dom'
import Layout from './components/Layout'
import Dashboard from './pages/Dashboard'
import Emails from './pages/Emails'
import Clients from './pages/Clients'
import Servers from './pages/Servers'
import Domains from './pages/Domains'

function App() {
  return (
    <Routes>
      <Route path="/" element={<Layout />}>
        <Route index element={<Navigate to="/admin" replace />} />
        <Route path="admin" element={<Dashboard />} />
        <Route path="admin/emails" element={<Emails />} />
        <Route path="admin/clients" element={<Clients />} />
        <Route path="admin/servers" element={<Servers />} />
        <Route path="admin/domains" element={<Domains />} />
      </Route>
    </Routes>
  )
}

export default App
