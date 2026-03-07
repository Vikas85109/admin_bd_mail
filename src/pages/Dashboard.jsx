import DashboardCards from "../components/DashboardCards";
import useStore from "../store/useStore";
import { themePresets } from "../theme/presets";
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
  HiOutlineArrowSmRight,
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
  Users: "bg-blue-50 text-blue-600",
  Domains: "bg-purple-50 text-purple-600",
  Security: "bg-red-50 text-red-600",
  Migration: "bg-cyan-50 text-cyan-600",
  Groups: "bg-green-50 text-green-600",
  Settings: "bg-amber-50 text-amber-600",
};

export default function Dashboard() {
  const logs = useStore((s) => s.logs);
  const recentLogins = useStore((s) => s.recentLogins);
  const themeColor = useStore((s) => s.themeColor);
  const colors = themePresets[themeColor] || themePresets.gold;
  const recentActivity = logs.slice(0, 8);

  return (
    <div>
      <div className="mb-5">
        <p className="text-[13px] text-gray-500">Welcome back, Admin. Here's your overview.</p>
      </div>

      <DashboardCards />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mt-4">
        {/* Email Usage Chart */}
        <div className="lg:col-span-2 bg-white rounded-lg border border-[#E5E7EB] p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-[13px] font-semibold text-[#1F2937]">Email Usage (This Week)</h3>
            <span className="text-[11px] text-gray-400">Last 7 days</span>
          </div>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={emailUsageData} barGap={2}>
              <CartesianGrid strokeDasharray="3 3" stroke="#F3F4F6" vertical={false} />
              <XAxis dataKey="name" tick={{ fontSize: 11, fill: "#9CA3AF" }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: "#9CA3AF" }} axisLine={false} tickLine={false} />
              <Tooltip
                contentStyle={{ borderRadius: "8px", border: "1px solid #E5E7EB", fontSize: "12px", boxShadow: "0 4px 6px -1px rgba(0,0,0,0.1)" }}
                cursor={{ fill: "rgba(99,102,241,0.04)" }}
              />
              <Legend wrapperStyle={{ fontSize: "11px", paddingTop: "8px" }} />
              <Bar dataKey="sent" fill={colors.primary} radius={[3, 3, 0, 0]} barSize={20} />
              <Bar dataKey="received" fill={colors.secondary} radius={[3, 3, 0, 0]} barSize={20} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Activity Timeline */}
        <div className="bg-white rounded-lg border border-[#E5E7EB] p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-[13px] font-semibold text-[#1F2937]">Activity Timeline</h3>
            <button className="text-[11px] text-[var(--theme-primary)] hover:underline flex items-center gap-0.5">
              View all <HiOutlineArrowSmRight className="text-xs" />
            </button>
          </div>
          <div className="space-y-3">
            {recentActivity.map((log, idx) => {
              const Icon = moduleIcons[log.module] || HiOutlineDocumentText;
              return (
                <div key={log.id} className="flex items-start gap-2.5 group">
                  <div className="relative flex flex-col items-center">
                    <div className={`w-7 h-7 rounded-md flex items-center justify-center shrink-0 ${moduleColors[log.module] || "bg-gray-50 text-gray-500"}`}>
                      <Icon className="text-xs" />
                    </div>
                    {idx < recentActivity.length - 1 && (
                      <div className="w-px h-full bg-[#F3F4F6] absolute top-7 left-1/2" />
                    )}
                  </div>
                  <div className="min-w-0 pb-2">
                    <p className="text-[12px] text-[#374151] truncate leading-tight">{log.action}</p>
                    <p className="text-[10px] text-gray-400 mt-0.5">{log.admin} &middot; {log.datetime}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Recent Logins */}
      <div className="mt-4 bg-white rounded-lg border border-[#E5E7EB]">
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-[#F3F4F6]">
          <h3 className="text-[13px] font-semibold text-[#1F2937]">Recent Logins</h3>
          <span className="text-[11px] text-gray-400">{recentLogins.length} entries</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-[#F3F4F6]">
                <th className="py-2.5 px-5 text-left text-[10px] font-semibold text-gray-400 uppercase tracking-wider">User</th>
                <th className="py-2.5 px-5 text-left text-[10px] font-semibold text-gray-400 uppercase tracking-wider">Time</th>
                <th className="py-2.5 px-5 text-left text-[10px] font-semibold text-gray-400 uppercase tracking-wider">IP Address</th>
                <th className="py-2.5 px-5 text-left text-[10px] font-semibold text-gray-400 uppercase tracking-wider">Location</th>
              </tr>
            </thead>
            <tbody>
              {recentLogins.map((login) => (
                <tr key={login.id} className="border-b border-[#F9FAFB] last:border-0 hover:bg-[#F9FAFB] transition-colors">
                  <td className="py-2.5 px-5">
                    <div className="flex items-center gap-2.5">
                      <div className="w-7 h-7 bg-[var(--theme-light)] rounded-full flex items-center justify-center text-[10px] font-semibold text-[var(--theme-primary)]">
                        {login.name.split(" ").map(n => n[0]).join("").slice(0,2)}
                      </div>
                      <div>
                        <p className="text-[12px] font-medium text-[#374151]">{login.name}</p>
                        <p className="text-[10px] text-gray-400">{login.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="py-2.5 px-5 text-[12px] text-gray-500">{login.time}</td>
                  <td className="py-2.5 px-5 text-[12px] text-gray-500 font-mono">{login.ip}</td>
                  <td className="py-2.5 px-5 text-[12px] text-gray-500">{login.location}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
