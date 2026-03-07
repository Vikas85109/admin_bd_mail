import useStore, { getStorageByDomain } from "../store/useStore";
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

const COLORS = ["#2563EB", "#7C3AED", "#06B6D4", "#F59E0B", "#EF4444", "#10B981"];

const tooltipStyle = { borderRadius: "8px", border: "1px solid #E5E7EB", fontSize: "12px" };
const tickStyle = { fontSize: 12, fill: "#9CA3AF" };

export default function Reports() {
  const logs = useStore((s) => s.logs);
  const users = useStore((s) => s.users);
  const domains = useStore((s) => s.domains);

  const storageData = getStorageByDomain(users, domains);

  // Compute email traffic from user count per domain
  const emailTrafficData = domains
    .filter((d) => d.status === "verified")
    .map((d) => {
      const userCount = users.filter((u) => u.email.endsWith(`@${d.name}`)).length;
      return { name: d.name, inbound: userCount * 280, outbound: userCount * 220 };
    });

  // Security alerts from logs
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
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-[#374151]">Reports</h1>
        <p className="text-sm text-gray-500 mt-1">Analytics and usage reports - data synced from store</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="bg-white rounded-xl border border-[#E5E7EB] p-5">
          <h3 className="text-sm font-semibold text-[#374151] mb-4">Email Traffic by Domain</h3>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={emailTrafficData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
              <XAxis dataKey="name" tick={tickStyle} />
              <YAxis tick={tickStyle} />
              <Tooltip contentStyle={tooltipStyle} />
              <Legend wrapperStyle={{ fontSize: "12px" }} />
              <Bar dataKey="inbound" fill="#2563EB" radius={[4, 4, 0, 0]} />
              <Bar dataKey="outbound" fill="#93C5FD" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white rounded-xl border border-[#E5E7EB] p-5">
          <h3 className="text-sm font-semibold text-[#374151] mb-4">Storage Usage by Domain (GB)</h3>
          {storageData.length > 0 ? (
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie data={storageData} cx="50%" cy="50%" innerRadius={60} outerRadius={90} dataKey="value" label={({ name, value }) => `${name}: ${value}GB`} labelLine={false}>
                  {storageData.map((_, i) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={tooltipStyle} />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-[250px] flex items-center justify-center text-sm text-gray-400">No verified domains with users</div>
          )}
        </div>

        <div className="bg-white rounded-xl border border-[#E5E7EB] p-5">
          <h3 className="text-sm font-semibold text-[#374151] mb-4">Login Activity</h3>
          <ResponsiveContainer width="100%" height={250}>
            <AreaChart data={loginActivityData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
              <XAxis dataKey="name" tick={tickStyle} />
              <YAxis tick={tickStyle} />
              <Tooltip contentStyle={tooltipStyle} />
              <Area type="monotone" dataKey="logins" stroke="#2563EB" fill="#DBEAFE" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white rounded-xl border border-[#E5E7EB] p-5">
          <h3 className="text-sm font-semibold text-[#374151] mb-4">Security Events (from Logs)</h3>
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={securityAlertData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
              <XAxis dataKey="name" tick={tickStyle} />
              <YAxis tick={tickStyle} />
              <Tooltip contentStyle={tooltipStyle} />
              <Line type="monotone" dataKey="alerts" stroke="#EF4444" strokeWidth={2} dot={{ fill: "#EF4444", r: 4 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
