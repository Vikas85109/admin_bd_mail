import DashboardCards from "../components/DashboardCards";
import useStore from "../store/useStore";
import { emailUsageData } from "../mock/logs";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from "recharts";
import {
  HiOutlineUser,
  HiOutlineGlobe,
  HiOutlineShieldCheck,
  HiOutlineDatabase,
  HiOutlineUserGroup,
  HiOutlineDocumentText,
} from "react-icons/hi";

const moduleIcons = {
  Users: HiOutlineUser,
  Domains: HiOutlineGlobe,
  Security: HiOutlineShieldCheck,
  Migration: HiOutlineDatabase,
  Groups: HiOutlineUserGroup,
  Settings: HiOutlineDocumentText,
};

const moduleColors = {
  Users: "bg-blue-100 text-blue-600",
  Domains: "bg-purple-100 text-purple-600",
  Security: "bg-red-100 text-red-600",
  Migration: "bg-cyan-100 text-cyan-600",
  Groups: "bg-green-100 text-green-600",
  Settings: "bg-orange-100 text-orange-600",
};

export default function Dashboard() {
  const logs = useStore((s) => s.logs);
  const recentLogins = useStore((s) => s.recentLogins);
  const recentActivity = logs.slice(0, 8);

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-[#374151]">Dashboard</h1>
        <p className="text-sm text-gray-500 mt-1">Welcome back, Admin. Here's your overview.</p>
      </div>

      <DashboardCards />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 mt-6">
        <div className="lg:col-span-2 bg-white rounded-xl border border-[#E5E7EB] p-5">
          <h3 className="text-sm font-semibold text-[#374151] mb-4">Email Usage (This Week)</h3>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={emailUsageData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
              <XAxis dataKey="name" tick={{ fontSize: 12, fill: "#9CA3AF" }} />
              <YAxis tick={{ fontSize: 12, fill: "#9CA3AF" }} />
              <Tooltip contentStyle={{ borderRadius: "8px", border: "1px solid #E5E7EB", fontSize: "12px" }} />
              <Legend wrapperStyle={{ fontSize: "12px" }} />
              <Bar dataKey="sent" fill="#2563EB" radius={[4, 4, 0, 0]} />
              <Bar dataKey="received" fill="#93C5FD" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white rounded-xl border border-[#E5E7EB] p-5">
          <h3 className="text-sm font-semibold text-[#374151] mb-4">Activity Timeline</h3>
          <div className="space-y-4">
            {recentActivity.map((log) => {
              const Icon = moduleIcons[log.module] || HiOutlineDocumentText;
              return (
                <div key={log.id} className="flex items-start gap-3">
                  <div className={`p-2 rounded-lg shrink-0 ${moduleColors[log.module] || "bg-gray-100 text-gray-600"}`}>
                    <Icon className="text-sm" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm text-[#374151] truncate">{log.action}</p>
                    <p className="text-xs text-gray-400 mt-0.5">{log.admin} &middot; {log.datetime}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="mt-6 bg-white rounded-xl border border-[#E5E7EB] p-5">
        <h3 className="text-sm font-semibold text-[#374151] mb-4">Recent Logins</h3>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-[#E5E7EB]">
                <th className="pb-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">User</th>
                <th className="pb-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Time</th>
                <th className="pb-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">IP Address</th>
                <th className="pb-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Location</th>
              </tr>
            </thead>
            <tbody>
              {recentLogins.map((login) => (
                <tr key={login.id} className="border-b border-[#E5E7EB] last:border-0">
                  <td className="py-3">
                    <p className="text-sm font-medium text-[#374151]">{login.name}</p>
                    <p className="text-xs text-gray-400">{login.email}</p>
                  </td>
                  <td className="py-3 text-sm text-gray-500">{login.time}</td>
                  <td className="py-3 text-sm text-gray-500 font-mono">{login.ip}</td>
                  <td className="py-3 text-sm text-gray-500">{login.location}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
