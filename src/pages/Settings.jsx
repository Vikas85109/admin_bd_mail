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
      {sections.map((section, sIdx) => (
        <div key={section.title} className="mb-5">
          <h2 className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider mb-2 px-1">{section.title}</h2>
          <div className="bg-white rounded-lg border border-[#E5E7EB] divide-y divide-[#F3F4F6]">
            {section.settings.map((setting) => (
              <div key={setting.id} className="flex items-center justify-between px-5 py-3.5 hover:bg-[#F9FAFB] transition-colors">
                <span className="text-[13px] font-medium text-[#374151]">{setting.label}</span>
                {setting.type === "toggle" ? (
                  <button
                    onClick={() => toggle(sIdx, setting.id)}
                    className={`relative w-10 h-[22px] rounded-full transition-colors ${
                      setting.enabled ? "bg-[#D4941A]" : "bg-gray-300"
                    }`}
                  >
                    <span
                      className={`absolute top-[2px] left-[2px] w-[18px] h-[18px] bg-white rounded-full shadow transition-transform ${
                        setting.enabled ? "translate-x-[18px]" : ""
                      }`}
                    />
                  </button>
                ) : (
                  <span className="text-[12px] text-gray-500 bg-[#F9FAFB] px-3 py-1 rounded-md">{setting.value}</span>
                )}
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
