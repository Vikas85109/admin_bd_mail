import { useState } from "react";
import useStore from "../store/useStore";
import { themePresets, themeOrder } from "../theme/presets";
import { HiOutlineCheck } from "react-icons/hi";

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
  const themeColor = useStore((s) => s.themeColor);
  const sidebarMode = useStore((s) => s.sidebarMode);
  const setThemeColor = useStore((s) => s.setThemeColor);
  const setSidebarMode = useStore((s) => s.setSidebarMode);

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
      {/* Theme Section */}
      <div className="mb-5">
        <h2 className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider mb-2 px-1">Theme</h2>
        <div className="bg-white rounded-lg border border-[#E5E7EB] p-5">
          {/* Left Panel Mode */}
          <div className="mb-5">
            <p className="text-[13px] font-medium text-[#374151] mb-3">Left panel</p>
            <div className="flex items-center gap-4">
              <button
                onClick={() => setSidebarMode("light")}
                className="flex flex-col items-center gap-2 cursor-pointer"
              >
                <div
                  className={`w-[80px] h-[56px] rounded-lg border-2 flex items-start p-2.5 transition-colors ${
                    sidebarMode === "light"
                      ? "border-[var(--theme-primary)] shadow-sm"
                      : "border-[#E5E7EB] hover:border-gray-300"
                  }`}
                  style={{ backgroundColor: "#FFFFFF" }}
                >
                  <div className="w-full space-y-1.5">
                    <div className="w-8 h-1 rounded-full" style={{ backgroundColor: "var(--theme-primary)" }} />
                    <div className="w-5 h-0.5 rounded-full bg-gray-300" />
                    <div className="w-6 h-0.5 rounded-full bg-gray-200" />
                  </div>
                </div>
                <span className={`text-[11px] font-medium ${sidebarMode === "light" ? "text-[var(--theme-primary)]" : "text-gray-500"}`}>
                  Light
                </span>
              </button>

              <button
                onClick={() => setSidebarMode("dark")}
                className="flex flex-col items-center gap-2 cursor-pointer"
              >
                <div
                  className={`w-[80px] h-[56px] rounded-lg border-2 flex items-start p-2.5 transition-colors ${
                    sidebarMode === "dark"
                      ? "border-[var(--theme-primary)] shadow-sm"
                      : "border-[#E5E7EB] hover:border-gray-300"
                  }`}
                  style={{ backgroundColor: "#1F2937" }}
                >
                  <div className="w-full space-y-1.5">
                    <div className="w-8 h-1 rounded-full" style={{ backgroundColor: "var(--theme-primary)" }} />
                    <div className="w-5 h-0.5 rounded-full bg-gray-600" />
                    <div className="w-6 h-0.5 rounded-full bg-gray-700" />
                  </div>
                </div>
                <span className={`text-[11px] font-medium ${sidebarMode === "dark" ? "text-[var(--theme-primary)]" : "text-gray-500"}`}>
                  Dark
                </span>
              </button>
            </div>
          </div>

          {/* Theme Color */}
          <div>
            <p className="text-[13px] font-medium text-[#374151] mb-3">Theme color</p>
            <div className="flex items-center gap-3">
              {themeOrder.map((key) => {
                const preset = themePresets[key];
                const isSelected = themeColor === key;
                return (
                  <button
                    key={key}
                    onClick={() => setThemeColor(key)}
                    title={preset.name}
                    className={`w-9 h-9 rounded-full flex items-center justify-center transition-all ${
                      isSelected ? "ring-2 ring-offset-2" : "hover:scale-110"
                    }`}
                    style={{
                      backgroundColor: preset.primary,
                      "--tw-ring-color": isSelected ? preset.primary : undefined,
                    }}
                  >
                    {isSelected && <HiOutlineCheck className="text-white text-sm" />}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Other Settings Sections */}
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
                      setting.enabled ? "bg-[var(--theme-primary)]" : "bg-gray-300"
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
