import {
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell,
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Legend,
} from "recharts";

const emailTrafficData = [
  { name: "Week 1", inbound: 3200, outbound: 2800 },
  { name: "Week 2", inbound: 3800, outbound: 3100 },
  { name: "Week 3", inbound: 3500, outbound: 3400 },
  { name: "Week 4", inbound: 4100, outbound: 3600 },
];

const storageData = [
  { name: "company.com", value: 850 },
  { name: "mybusiness.net", value: 420 },
  { name: "startup.io", value: 310 },
  { name: "enterprise.org", value: 220 },
];

const loginActivityData = [
  { name: "Mon", logins: 145 },
  { name: "Tue", logins: 132 },
  { name: "Wed", logins: 168 },
  { name: "Thu", logins: 155 },
  { name: "Fri", logins: 140 },
  { name: "Sat", logins: 45 },
  { name: "Sun", logins: 38 },
];

const securityAlertData = [
  { name: "Jan", alerts: 12 },
  { name: "Feb", alerts: 8 },
  { name: "Mar", alerts: 15 },
  { name: "Apr", alerts: 6 },
  { name: "May", alerts: 10 },
  { name: "Jun", alerts: 3 },
];

const COLORS = ["#2563EB", "#7C3AED", "#06B6D4", "#F59E0B"];

export default function Reports() {
  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-[#374151]">Reports</h1>
        <p className="text-sm text-gray-500 mt-1">Analytics and usage reports</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Email Traffic */}
        <div className="bg-white rounded-xl border border-[#E5E7EB] p-5">
          <h3 className="text-sm font-semibold text-[#374151] mb-4">Email Traffic</h3>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={emailTrafficData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
              <XAxis dataKey="name" tick={{ fontSize: 12, fill: "#9CA3AF" }} />
              <YAxis tick={{ fontSize: 12, fill: "#9CA3AF" }} />
              <Tooltip contentStyle={{ borderRadius: "8px", border: "1px solid #E5E7EB", fontSize: "12px" }} />
              <Legend wrapperStyle={{ fontSize: "12px" }} />
              <Bar dataKey="inbound" fill="#2563EB" radius={[4, 4, 0, 0]} />
              <Bar dataKey="outbound" fill="#93C5FD" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Storage Usage */}
        <div className="bg-white rounded-xl border border-[#E5E7EB] p-5">
          <h3 className="text-sm font-semibold text-[#374151] mb-4">Storage Usage (GB)</h3>
          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Pie data={storageData} cx="50%" cy="50%" innerRadius={60} outerRadius={90} dataKey="value" label={({ name, value }) => `${name}: ${value}GB`} labelLine={false}>
                {storageData.map((_, i) => (
                  <Cell key={i} fill={COLORS[i % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip contentStyle={{ borderRadius: "8px", border: "1px solid #E5E7EB", fontSize: "12px" }} />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Login Activity */}
        <div className="bg-white rounded-xl border border-[#E5E7EB] p-5">
          <h3 className="text-sm font-semibold text-[#374151] mb-4">Login Activity</h3>
          <ResponsiveContainer width="100%" height={250}>
            <AreaChart data={loginActivityData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
              <XAxis dataKey="name" tick={{ fontSize: 12, fill: "#9CA3AF" }} />
              <YAxis tick={{ fontSize: 12, fill: "#9CA3AF" }} />
              <Tooltip contentStyle={{ borderRadius: "8px", border: "1px solid #E5E7EB", fontSize: "12px" }} />
              <Area type="monotone" dataKey="logins" stroke="#2563EB" fill="#DBEAFE" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Security Alerts */}
        <div className="bg-white rounded-xl border border-[#E5E7EB] p-5">
          <h3 className="text-sm font-semibold text-[#374151] mb-4">Security Alerts</h3>
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={securityAlertData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
              <XAxis dataKey="name" tick={{ fontSize: 12, fill: "#9CA3AF" }} />
              <YAxis tick={{ fontSize: 12, fill: "#9CA3AF" }} />
              <Tooltip contentStyle={{ borderRadius: "8px", border: "1px solid #E5E7EB", fontSize: "12px" }} />
              <Line type="monotone" dataKey="alerts" stroke="#EF4444" strokeWidth={2} dot={{ fill: "#EF4444", r: 4 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
