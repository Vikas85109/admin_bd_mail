import { useState } from "react";

const initialSettings = [
  { id: 1, category: "Storage", label: "Mailbox Storage Limit", description: "Set maximum storage per user mailbox", value: "5 GB", type: "text" },
  { id: 2, category: "Storage", label: "Email Retention Policy", description: "Auto-delete emails older than specified period", value: "365 days", type: "text" },
  { id: 3, category: "Storage", label: "Attachment Size Limit", description: "Maximum attachment size for outgoing emails", value: "25 MB", type: "text" },
  { id: 4, category: "Protocols", label: "IMAP Access", description: "Allow users to access emails via IMAP clients", enabled: true, type: "toggle" },
  { id: 5, category: "Protocols", label: "POP Access", description: "Allow users to access emails via POP3 clients", enabled: false, type: "toggle" },
  { id: 6, category: "Protocols", label: "SMTP Relay", description: "Enable SMTP relay for sending emails from external apps", enabled: true, type: "toggle" },
  { id: 7, category: "Features", label: "Email Forwarding", description: "Allow users to set up email forwarding rules", enabled: true, type: "toggle" },
  { id: 8, category: "Features", label: "Auto-Reply", description: "Allow users to set vacation auto-replies", enabled: true, type: "toggle" },
  { id: 9, category: "Features", label: "Email Aliases", description: "Allow users to create email aliases", enabled: false, type: "toggle" },
];

export default function MailSettings() {
  const [settings, setSettings] = useState(initialSettings);

  const toggleSetting = (id) => {
    setSettings(settings.map((s) => (s.id === id ? { ...s, enabled: !s.enabled } : s)));
  };

  const categories = [...new Set(settings.map((s) => s.category))];

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-[#374151]">Mail Settings</h1>
        <p className="text-sm text-gray-500 mt-1">Configure email server settings and policies</p>
      </div>

      {categories.map((cat) => (
        <div key={cat} className="mb-6">
          <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-3">{cat}</h2>
          <div className="bg-white rounded-xl border border-[#E5E7EB] divide-y divide-[#E5E7EB]">
            {settings
              .filter((s) => s.category === cat)
              .map((setting) => (
                <div key={setting.id} className="flex items-center justify-between p-4 hover:bg-gray-50 transition-colors">
                  <div>
                    <p className="text-sm font-medium text-[#374151]">{setting.label}</p>
                    <p className="text-xs text-gray-400 mt-0.5">{setting.description}</p>
                  </div>
                  {setting.type === "toggle" ? (
                    <button
                      onClick={() => toggleSetting(setting.id)}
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
                    <span className="text-sm font-medium text-[#2563EB] bg-blue-50 px-3 py-1 rounded-lg">
                      {setting.value}
                    </span>
                  )}
                </div>
              ))}
          </div>
        </div>
      ))}
    </div>
  );
}
