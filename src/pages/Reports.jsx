import useStore, { getStorageByDomain } from "../store/useStore";
import { themePresets } from "../theme/presets";
import { emailUsageData } from "../mock/logs";
import {
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell,
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Legend,
} from "recharts";

const loginActivityData = [
  { name: "Mon", logins: 145 },
  { name: "Tue", logins: 132 },
  { name: "Wed", logins: 168 },
  { name: "Thu", logins: 155 },
  { name: "Fri", logins: 140 },
  { name: "Sat", logins: 45 },
  { name: "Sun", logins: 38 },
];

const STATIC_COLORS = ["#7C3AED", "#06B6D4", "#F59E0B", "#EF4444", "#10B981"];

const tooltipStyle = { borderRadius: "8px", border: "1px solid #E5E7EB", fontSize: "11px", boxShadow: "0 4px 6px -1px rgba(0,0,0,0.1)" };
const tickStyle = { fontSize: 11, fill: "#9CA3AF" };

export default function Reports() {
  const logs = useStore((s) => s.logs);
  const users = useStore((s) => s.users);
  const domains = useStore((s) => s.domains);
  const themeColor = useStore((s) => s.themeColor);
  const colors = themePresets[themeColor] || themePresets.gold;
  const COLORS = [colors.primary, ...STATIC_COLORS];

  const storageData = getStorageByDomain(users, domains);

  const emailTrafficData = domains
    .filter((d) => d.status === "verified")
    .map((d) => {
      const userCount = users.filter((u) => u.email.endsWith(`@${d.name}`)).length;
      return { name: d.name, inbound: userCount * 280, outbound: userCount * 220 };
    });

  const securityLogs = logs.filter((l) => l.module === "Security");
  const alertsByMonth = {};
  securityLogs.forEach((l) => {
    const month = l.datetime.includes("Mar") ? "Mar" : l.datetime.includes("Feb") ? "Feb" : l.datetime.includes("Jan") ? "Jan" : "Other";
    alertsByMonth[month] = (alertsByMonth[month] || 0) + 1;
  });
  const securityAlertData = Object.entries(alertsByMonth).map(([name, alerts]) => ({ name, alerts }));
  if (securityAlertData.length === 0) {
    securityAlertData.push({ name: "No Data", alerts: 0 });
  }

  return (
    <div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="bg-white rounded-lg border border-[#E5E7EB] p-5">
          <h3 className="text-[13px] font-semibold text-[#1F2937] mb-4">Email Traffic by Domain</h3>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={emailTrafficData} barGap={2}>
              <CartesianGrid strokeDasharray="3 3" stroke="#F3F4F6" vertical={false} />
              <XAxis dataKey="name" tick={tickStyle} axisLine={false} tickLine={false} />
              <YAxis tick={tickStyle} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={tooltipStyle} cursor={{ fill: "rgba(99,102,241,0.04)" }} />
              <Legend wrapperStyle={{ fontSize: "11px" }} />
              <Bar dataKey="inbound" fill={colors.primary} radius={[3, 3, 0, 0]} barSize={18} />
              <Bar dataKey="outbound" fill={colors.secondary} radius={[3, 3, 0, 0]} barSize={18} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white rounded-lg border border-[#E5E7EB] p-5">
          <h3 className="text-[13px] font-semibold text-[#1F2937] mb-4">Storage Usage by Domain (MB)</h3>
          {storageData.length > 0 ? (
            <ResponsiveContainer width="100%" height={240}>
              <PieChart>
                <Pie data={storageData} cx="50%" cy="50%" innerRadius={55} outerRadius={85} dataKey="value" label={({ name, value }) => `${name}: ${value}MB`} labelLine={false}>
                  {storageData.map((_, i) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={tooltipStyle} />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-[240px] flex items-center justify-center text-[12px] text-gray-400">No verified domains with users</div>
          )}
        </div>

        <div className="bg-white rounded-lg border border-[#E5E7EB] p-5">
          <h3 className="text-[13px] font-semibold text-[#1F2937] mb-4">Login Activity</h3>
          <ResponsiveContainer width="100%" height={240}>
            <AreaChart data={loginActivityData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#F3F4F6" vertical={false} />
              <XAxis dataKey="name" tick={tickStyle} axisLine={false} tickLine={false} />
              <YAxis tick={tickStyle} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={tooltipStyle} />
              <Area type="monotone" dataKey="logins" stroke={colors.primary} fill={colors.light} strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white rounded-lg border border-[#E5E7EB] p-5">
          <h3 className="text-[13px] font-semibold text-[#1F2937] mb-4">Security Events (from Logs)</h3>
          <ResponsiveContainer width="100%" height={240}>
            <LineChart data={securityAlertData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#F3F4F6" vertical={false} />
              <XAxis dataKey="name" tick={tickStyle} axisLine={false} tickLine={false} />
              <YAxis tick={tickStyle} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={tooltipStyle} />
              <Line type="monotone" dataKey="alerts" stroke="#EF4444" strokeWidth={2} dot={{ fill: "#EF4444", r: 3 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
