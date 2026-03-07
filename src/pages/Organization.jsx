import { HiOutlineOfficeBuilding, HiOutlineGlobe, HiOutlineMail, HiOutlinePhone, HiOutlineLocationMarker, HiOutlineCalendar } from "react-icons/hi";

export default function Organization() {
  return (
    <div>
      <div className="bg-white rounded-lg border border-[#E5E7EB]">
        <div className="p-6 border-b border-[#F3F4F6]">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 bg-gradient-to-br from-[var(--theme-primary)] to-[var(--theme-lighter)] rounded-xl flex items-center justify-center text-white text-xl font-bold shadow-sm">
              BD
            </div>
            <div>
              <h2 className="text-[15px] font-semibold text-[#1F2937]">BindassDeal Inc.</h2>
              <p className="text-[12px] text-gray-400 mt-0.5">Technology Company &middot; Premium Plan</p>
            </div>
          </div>
        </div>

        <div className="p-6">
          <h3 className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider mb-3">Organization Details</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {[
              { icon: HiOutlineOfficeBuilding, label: "Company Name", value: "BindassDeal Inc." },
              { icon: HiOutlineGlobe, label: "Website", value: "www.bindassdeal.com" },
              { icon: HiOutlineMail, label: "Admin Email", value: "admin@company.com" },
              { icon: HiOutlinePhone, label: "Phone", value: "+91 98765 43210" },
              { icon: HiOutlineLocationMarker, label: "Location", value: "Mumbai, India" },
              { icon: HiOutlineCalendar, label: "Created", value: "January 2024" },
            ].map((item) => (
              <div key={item.label} className="flex items-center gap-3 p-3.5 bg-[#F9FAFB] rounded-lg border border-[#F3F4F6]">
                <div className="w-8 h-8 bg-white rounded-md flex items-center justify-center border border-[#E5E7EB]">
                  <item.icon className="text-[15px] text-gray-400" />
                </div>
                <div>
                  <p className="text-[10px] text-gray-400 uppercase tracking-wide">{item.label}</p>
                  <p className="text-[13px] font-medium text-[#374151]">{item.value}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
