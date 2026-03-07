import useStore from "../store/useStore";

export default function MailSettings() {
  const settings = useStore((s) => s.mailSettings);
  const toggleMailSetting = useStore((s) => s.toggleMailSetting);
  const updateMailSettingValue = useStore((s) => s.updateMailSettingValue);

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
                      onClick={() => toggleMailSetting(setting.id)}
                      className={`relative w-11 h-6 rounded-full transition-colors ${
                        setting.enabled ? "bg-[#2563EB]" : "bg-gray-300"
                      }`}
                    >
                      <span className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform ${setting.enabled ? "translate-x-5" : ""}`} />
                    </button>
                  ) : (
                    <input
                      type="text"
                      value={setting.value}
                      onChange={(e) => updateMailSettingValue(setting.id, e.target.value)}
                      className="text-sm font-medium text-[#2563EB] bg-blue-50 px-3 py-1 rounded-lg border-0 text-right w-28 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  )}
                </div>
              ))}
          </div>
        </div>
      ))}
    </div>
  );
}
