import { useState } from "react";
import {
  HiOutlineShieldCheck,
  HiOutlineBell,
  HiOutlineLockClosed,
  HiOutlineBan,
  HiOutlineCheckCircle,
  HiOutlineExclamation,
} from "react-icons/hi";

const initialFeatures = [
  {
    id: 1,
    title: "Two Factor Authentication",
    description: "Require 2FA for all user accounts to enhance login security",
    icon: HiOutlineShieldCheck,
    enabled: true,
    color: "text-green-600 bg-green-100",
  },
  {
    id: 2,
    title: "Login Alerts",
    description: "Send email notifications for suspicious login attempts",
    icon: HiOutlineBell,
    enabled: true,
    color: "text-blue-600 bg-blue-100",
  },
  {
    id: 3,
    title: "Password Policy",
    description: "Enforce strong password requirements (min 12 chars, special chars, numbers)",
    icon: HiOutlineLockClosed,
    enabled: true,
    color: "text-purple-600 bg-purple-100",
  },
  {
    id: 4,
    title: "Blocked IPs",
    description: "Automatically block IPs with multiple failed login attempts",
    icon: HiOutlineBan,
    enabled: false,
    color: "text-red-600 bg-red-100",
  },
  {
    id: 5,
    title: "Allowed IP List",
    description: "Restrict admin access to specific IP addresses only",
    icon: HiOutlineCheckCircle,
    enabled: false,
    color: "text-cyan-600 bg-cyan-100",
  },
  {
    id: 6,
    title: "Suspicious Login Detection",
    description: "AI-powered detection for unusual login patterns and locations",
    icon: HiOutlineExclamation,
    enabled: true,
    color: "text-orange-600 bg-orange-100",
  },
];

export default function Security() {
  const [features, setFeatures] = useState(initialFeatures);

  const toggle = (id) => {
    setFeatures(features.map((f) => (f.id === id ? { ...f, enabled: !f.enabled } : f)));
  };

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-[#374151]">Security & Compliance</h1>
        <p className="text-sm text-gray-500 mt-1">Manage security policies and access controls</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {features.map((feature) => (
          <div
            key={feature.id}
            className="bg-white rounded-xl border border-[#E5E7EB] p-5 hover:shadow-md transition-shadow"
          >
            <div className="flex items-start justify-between">
              <div className="flex items-start gap-4">
                <div className={`p-3 rounded-lg ${feature.color}`}>
                  <feature.icon className="text-xl" />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-[#374151]">{feature.title}</h3>
                  <p className="text-xs text-gray-400 mt-1 leading-relaxed">{feature.description}</p>
                </div>
              </div>
              <button
                onClick={() => toggle(feature.id)}
                className={`relative w-11 h-6 rounded-full transition-colors flex-shrink-0 ml-4 ${
                  feature.enabled ? "bg-[#2563EB]" : "bg-gray-300"
                }`}
              >
                <span
                  className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform ${
                    feature.enabled ? "translate-x-5" : ""
                  }`}
                />
              </button>
            </div>
            <div className="mt-3 pt-3 border-t border-[#E5E7EB]">
              <span className={`text-xs font-medium ${feature.enabled ? "text-green-600" : "text-gray-400"}`}>
                {feature.enabled ? "Enabled" : "Disabled"}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
