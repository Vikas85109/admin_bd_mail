import useStore from "../store/useStore";

export default function MailSettings() {
  const settings = useStore((s) => s.mailSettings);
  const toggleMailSetting = useStore((s) => s.toggleMailSetting);
  const updateMailSettingValue = useStore((s) => s.updateMailSettingValue);

  const categories = [...new Set(settings.map((s) => s.category))];

  return (
    <div>
      {categories.map((cat) => (
        <div key={cat} className="mb-5">
          <h2 className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider mb-2 px-1">{cat}</h2>
          <div className="bg-white rounded-lg border border-[#E5E7EB] divide-y divide-[#F3F4F6]">
            {settings
              .filter((s) => s.category === cat)
              .map((setting) => (
                <div key={setting.id} className="flex items-center justify-between px-5 py-3.5 hover:bg-[#F9FAFB] transition-colors">
                  <div>
                    <p className="text-[13px] font-medium text-[#374151]">{setting.label}</p>
                    <p className="text-[11px] text-gray-400 mt-0.5">{setting.description}</p>
                  </div>
                  {setting.type === "toggle" ? (
                    <button
                      onClick={() => toggleMailSetting(setting.id)}
                      className={`relative w-10 h-[22px] rounded-full transition-colors shrink-0 ml-4 ${
                        setting.enabled ? "bg-[var(--theme-primary)]" : "bg-gray-300"
                      }`}
                    >
                      <span className={`absolute top-[2px] left-[2px] w-[18px] h-[18px] bg-white rounded-full shadow transition-transform ${setting.enabled ? "translate-x-[18px]" : ""}`} />
                    </button>
                  ) : (
                    <input
                      type="text"
                      value={setting.value}
                      onChange={(e) => updateMailSettingValue(setting.id, e.target.value)}
                      className="text-[12px] font-medium text-[var(--theme-primary)] bg-[var(--theme-light)] px-3 py-1.5 rounded-md border border-[var(--theme-light)] text-right w-28 focus:outline-none focus:ring-1 focus:ring-[var(--theme-primary)] shrink-0 ml-4"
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
