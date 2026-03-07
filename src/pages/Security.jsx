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
  shield: "text-green-600 bg-green-50",
  bell: "text-blue-600 bg-blue-50",
  lock: "text-purple-600 bg-purple-50",
  ban: "text-red-600 bg-red-50",
  check: "text-cyan-600 bg-cyan-50",
  exclamation: "text-amber-600 bg-amber-50",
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
      <div className="flex items-center gap-3 mb-5">
        <div className="flex items-center gap-2 px-3 py-1.5 bg-white rounded-md border border-[#E5E7EB]">
          <div className="w-2 h-2 bg-red-400 rounded-full" />
          <span className="text-[12px] text-gray-500">{stats.securityAlerts} disabled</span>
        </div>
        <div className="flex items-center gap-2 px-3 py-1.5 bg-white rounded-md border border-[#E5E7EB]">
          <div className="w-2 h-2 bg-amber-400 rounded-full" />
          <span className="text-[12px] text-gray-500">{stats.blockedUsers} blocked users</span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {securityFeatures.map((feature) => {
          const Icon = iconMap[feature.icon] || HiOutlineShieldCheck;
          const color = colorMap[feature.icon] || "text-gray-600 bg-gray-50";
          return (
            <div key={feature.id} className="bg-white rounded-lg border border-[#E5E7EB] p-4 hover:shadow-sm transition-shadow">
              <div className="flex items-start justify-between">
                <div className="flex items-start gap-3">
                  <div className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${color}`}>
                    <Icon className="text-lg" />
                  </div>
                  <div>
                    <h3 className="text-[13px] font-semibold text-[#1F2937]">{feature.title}</h3>
                    <p className="text-[11px] text-gray-400 mt-0.5 leading-relaxed">{feature.description}</p>
                  </div>
                </div>
                <button
                  onClick={() => toggleSecurityFeature(feature.id)}
                  className={`relative w-10 h-[22px] rounded-full transition-colors shrink-0 ml-3 ${feature.enabled ? "bg-[var(--theme-primary)]" : "bg-gray-300"}`}
                >
                  <span className={`absolute top-[2px] left-[2px] w-[18px] h-[18px] bg-white rounded-full shadow transition-transform ${feature.enabled ? "translate-x-[18px]" : ""}`} />
                </button>
              </div>
              <div className="mt-3 pt-3 border-t border-[#F3F4F6]">
                <div className="flex items-center gap-1.5">
                  <div className={`w-1.5 h-1.5 rounded-full ${feature.enabled ? "bg-green-400" : "bg-gray-300"}`} />
                  <span className={`text-[11px] font-medium ${feature.enabled ? "text-green-600" : "text-gray-400"}`}>
                    {feature.enabled ? "Active" : "Inactive"}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
