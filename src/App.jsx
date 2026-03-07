import { useEffect } from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import useStore from "./store/useStore";
import { applyTheme } from "./theme/presets";
import Sidebar from "./components/Sidebar";
import Header from "./components/Header";
import Dashboard from "./pages/Dashboard";
import Organization from "./pages/Organization";
import Domains from "./pages/Domains";
import Users from "./pages/Users";
import Groups from "./pages/Groups";
import MailSettings from "./pages/MailSettings";
import Security from "./pages/Security";
import Migration from "./pages/Migration";
import Logs from "./pages/Logs";
import Reports from "./pages/Reports";
import Servers from "./pages/Servers";
import Settings from "./pages/Settings";

export default function App() {
  const collapsed = useStore((s) => s.sidebarCollapsed);
  const themeColor = useStore((s) => s.themeColor);

  useEffect(() => {
    applyTheme(themeColor);
  }, [themeColor]);

  return (
    <Router>
      <div className="flex min-h-screen bg-[#F3F4F6]">
        <Sidebar />
        <div className={`flex-1 transition-all duration-200 ${collapsed ? "ml-[60px]" : "ml-[240px]"}`}>
          <Header />
          <main className="p-5">
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/organization" element={<Organization />} />
              <Route path="/domains" element={<Domains />} />
              <Route path="/users" element={<Users />} />
              <Route path="/groups" element={<Groups />} />
              <Route path="/mail-settings" element={<MailSettings />} />
              <Route path="/security" element={<Security />} />
              <Route path="/servers" element={<Servers />} />
              <Route path="/migration" element={<Migration />} />
              <Route path="/logs" element={<Logs />} />
              <Route path="/reports" element={<Reports />} />
              <Route path="/settings" element={<Settings />} />
            </Routes>
          </main>
        </div>
      </div>
    </Router>
  );
}
