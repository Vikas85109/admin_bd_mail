import {
  HiOutlineUsers,
  HiOutlineStatusOnline,
  HiOutlineGlobe,
  HiOutlineServer,
  HiOutlineMail,
  HiOutlineExclamationCircle,
} from "react-icons/hi";

const cards = [
  { title: "Total Users", value: "22", icon: HiOutlineUsers, color: "bg-blue-500", change: "+3 this week" },
  { title: "Active Users", value: "16", icon: HiOutlineStatusOnline, color: "bg-green-500", change: "72% of total" },
  { title: "Domains", value: "6", icon: HiOutlineGlobe, color: "bg-purple-500", change: "3 verified" },
  { title: "Storage Used", value: "1.8 TB", icon: HiOutlineServer, color: "bg-orange-500", change: "of 5 TB" },
  { title: "Emails Sent Today", value: "1,247", icon: HiOutlineMail, color: "bg-cyan-500", change: "+12% vs yesterday" },
  { title: "Security Alerts", value: "3", icon: HiOutlineExclamationCircle, color: "bg-red-500", change: "2 critical" },
];

export default function DashboardCards() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
      {cards.map((card) => (
        <div
          key={card.title}
          className="bg-white rounded-xl border border-[#E5E7EB] p-5 hover:shadow-md transition-shadow"
        >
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
