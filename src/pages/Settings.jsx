import { useState } from "react";

const settingSections = [
  {
    title: "General",
    settings: [
      { id: "timezone", label: "Timezone", value: "Asia/Kolkata (UTC+5:30)", type: "text" },
      { id: "language", label: "Language", value: "English", type: "text" },
      { id: "dateformat", label: "Date Format", value: "DD/MM/YYYY", type: "text" },
    ],
  },
  {
    title: "Notifications",
    settings: [
      { id: "email_notif", label: "Email Notifications", enabled: true, type: "toggle" },
      { id: "security_notif", label: "Security Alerts", enabled: true, type: "toggle" },
      { id: "usage_notif", label: "Usage Reports", enabled: false, type: "toggle" },
    ],
  },
  {
    title: "Appearance",
    settings: [
      { id: "compact", label: "Compact Mode", enabled: false, type: "toggle" },
      { id: "animations", label: "Enable Animations", enabled: true, type: "toggle" },
    ],
  },
];

export default function Settings() {
  const [sections, setSections] = useState(settingSections);

  const toggle = (sectionIdx, settingId) => {
    setSections(
      sections.map((sec, i) =>
        i === sectionIdx
          ? { ...sec, settings: sec.settings.map((s) => (s.id === settingId ? { ...s, enabled: !s.enabled } : s)) }
          : sec
      )
    );
  };

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-[#374151]">Settings</h1>
        <p className="text-sm text-gray-500 mt-1">Configure application preferences</p>
      </div>

      {sections.map((section, sIdx) => (
        <div key={section.title} className="mb-6">
          <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-3">{section.title}</h2>
          <div className="bg-white rounded-xl border border-[#E5E7EB] divide-y divide-[#E5E7EB]">
            {section.settings.map((setting) => (
              <div key={setting.id} className="flex items-center justify-between p-4 hover:bg-gray-50 transition-colors">
                <span className="text-sm font-medium text-[#374151]">{setting.label}</span>
                {setting.type === "toggle" ? (
                  <button
                    onClick={() => toggle(sIdx, setting.id)}
                    className={`relative w-11 h-6 rounded-full transition-colors ${
                      setting.enabled ? "bg-[#2563EB]" : "bg-gray-300"
                    }`}
                  >
                    <span
                      className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform ${
                        setting.enabled ? "translate-x-5" : ""
                      }`}
                    />
                  </button>
                ) : (
                  <span className="text-sm text-gray-500">{setting.value}</span>
                )}
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
