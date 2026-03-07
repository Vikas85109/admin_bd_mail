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
    { title: "Total Users", value: stats.totalUsers, icon: HiOutlineUsers, iconBg: "bg-blue-50", iconColor: "text-blue-600", sub: `${stats.activeUsers} active`, accent: "border-l-blue-500" },
    { title: "Active Users", value: stats.activeUsers, icon: HiOutlineStatusOnline, iconBg: "bg-green-50", iconColor: "text-green-600", sub: `${Math.round((stats.activeUsers / Math.max(stats.totalUsers, 1)) * 100)}% of total`, accent: "border-l-green-500" },
    { title: "Domains", value: stats.totalDomains, icon: HiOutlineGlobe, iconBg: "bg-purple-50", iconColor: "text-purple-600", sub: `${stats.verifiedDomains} verified`, accent: "border-l-purple-500" },
    { title: "Storage Used", value: `${stats.storageGB} TB`, icon: HiOutlineServer, iconBg: "bg-amber-50", iconColor: "text-amber-600", sub: "of 5 TB quota", accent: "border-l-amber-500" },
    { title: "Emails Today", value: stats.totalEmails.toLocaleString(), icon: HiOutlineMail, iconBg: "bg-cyan-50", iconColor: "text-cyan-600", sub: "+12% vs yesterday", accent: "border-l-cyan-500" },
    { title: "Security Alerts", value: stats.securityAlerts, icon: HiOutlineExclamationCircle, iconBg: "bg-red-50", iconColor: "text-red-600", sub: `${stats.blockedUsers} blocked users`, accent: "border-l-red-500" },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {cards.map((card) => (
        <div key={card.title} className={`bg-white rounded-lg border border-[#E5E7EB] border-l-[3px] ${card.accent} p-4 hover:shadow-sm transition-shadow`}>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[11px] font-medium text-gray-400 uppercase tracking-wide">{card.title}</p>
              <p className="text-[22px] font-bold text-[#1F2937] mt-0.5 leading-tight">{card.value}</p>
              <p className="text-[11px] text-gray-400 mt-1">{card.sub}</p>
            </div>
            <div className={`${card.iconBg} w-10 h-10 rounded-lg flex items-center justify-center`}>
              <card.icon className={`text-lg ${card.iconColor}`} />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
