import useStore, { computeStats } from "../store/useStore";
import {
  HiOutlineUsers,
  HiOutlineStatusOnline,
  HiOutlineGlobe,
  HiOutlineServer,
  HiOutlineMail,
  HiOutlineExclamationCircle,
} from "react-icons/hi";

export default function DashboardCards() {
  const users = useStore((s) => s.users);
  const domains = useStore((s) => s.domains);
  const securityFeatures = useStore((s) => s.securityFeatures);
  const logs = useStore((s) => s.logs);
  const stats = computeStats(users, domains, securityFeatures, logs);

  const cards = [
    { title: "Total Users", value: stats.totalUsers, icon: HiOutlineUsers, color: "bg-blue-500", change: `${stats.activeUsers} active` },
    { title: "Active Users", value: stats.activeUsers, icon: HiOutlineStatusOnline, color: "bg-green-500", change: `${Math.round((stats.activeUsers / Math.max(stats.totalUsers, 1)) * 100)}% of total` },
    { title: "Domains", value: stats.totalDomains, icon: HiOutlineGlobe, color: "bg-purple-500", change: `${stats.verifiedDomains} verified` },
    { title: "Storage Used", value: `${stats.storageGB} TB`, icon: HiOutlineServer, color: "bg-orange-500", change: "of 5 TB" },
    { title: "Emails Sent Today", value: stats.totalEmails.toLocaleString(), icon: HiOutlineMail, color: "bg-cyan-500", change: "+12% vs yesterday" },
    { title: "Security Alerts", value: stats.securityAlerts, icon: HiOutlineExclamationCircle, color: "bg-red-500", change: `${stats.blockedUsers} blocked users` },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
      {cards.map((card) => (
        <div key={card.title} className="bg-white rounded-xl border border-[#E5E7EB] p-5 hover:shadow-md transition-shadow">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm text-gray-500">{card.title}</p>
              <p className="text-2xl font-bold text-[#374151] mt-1">{card.value}</p>
              <p className="text-xs text-gray-400 mt-1">{card.change}</p>
            </div>
            <div className={`${card.color} p-3 rounded-lg`}>
              <card.icon className="text-xl text-white" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
