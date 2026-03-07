import useStore, { computeStats } from "../store/useStore";
import {
  HiOutlineShieldCheck,
  HiOutlineBell,
  HiOutlineLockClosed,
  HiOutlineBan,
  HiOutlineCheckCircle,
  HiOutlineExclamation,
} from "react-icons/hi";

const iconMap = {
  shield: HiOutlineShieldCheck,
  bell: HiOutlineBell,
  lock: HiOutlineLockClosed,
  ban: HiOutlineBan,
  check: HiOutlineCheckCircle,
  exclamation: HiOutlineExclamation,
};

const colorMap = {
  shield: "text-green-600 bg-green-100",
  bell: "text-blue-600 bg-blue-100",
  lock: "text-purple-600 bg-purple-100",
  ban: "text-red-600 bg-red-100",
  check: "text-cyan-600 bg-cyan-100",
  exclamation: "text-orange-600 bg-orange-100",
};

export default function Security() {
  const securityFeatures = useStore((s) => s.securityFeatures);
  const toggleSecurityFeature = useStore((s) => s.toggleSecurityFeature);
  const users = useStore((s) => s.users);
  const domains = useStore((s) => s.domains);
  const logs = useStore((s) => s.logs);
  const stats = computeStats(users, domains, securityFeatures, logs);

  return (
    <div>
      <div className="mb-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-[#374151]">Security & Compliance</h1>
            <p className="text-sm text-gray-500 mt-1">Manage security policies and access controls</p>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-right">
              <p className="text-xs text-gray-400">Disabled Features</p>
              <p className="text-lg font-bold text-red-600">{stats.securityAlerts}</p>
            </div>
            <div className="text-right">
              <p className="text-xs text-gray-400">Blocked Users</p>
              <p className="text-lg font-bold text-orange-600">{stats.blockedUsers}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {securityFeatures.map((feature) => {
          const Icon = iconMap[feature.icon] || HiOutlineShieldCheck;
          const color = colorMap[feature.icon] || "text-gray-600 bg-gray-100";
          return (
            <div key={feature.id} className="bg-white rounded-xl border border-[#E5E7EB] p-5 hover:shadow-md transition-shadow">
              <div className="flex items-start justify-between">
                <div className="flex items-start gap-4">
                  <div className={`p-3 rounded-lg ${color}`}>
                    <Icon className="text-xl" />
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-[#374151]">{feature.title}</h3>
                    <p className="text-xs text-gray-400 mt-1 leading-relaxed">{feature.description}</p>
                  </div>
                </div>
                <button
                  onClick={() => toggleSecurityFeature(feature.id)}
                  className={`relative w-11 h-6 rounded-full transition-colors shrink-0 ml-4 ${feature.enabled ? "bg-[#2563EB]" : "bg-gray-300"}`}
                >
                  <span className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform ${feature.enabled ? "translate-x-5" : ""}`} />
                </button>
              </div>
              <div className="mt-3 pt-3 border-t border-[#E5E7EB]">
                <span className={`text-xs font-medium ${feature.enabled ? "text-green-600" : "text-gray-400"}`}>
                  {feature.enabled ? "Enabled" : "Disabled"}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
