import { HiOutlineOfficeBuilding, HiOutlineGlobe, HiOutlineMail, HiOutlinePhone } from "react-icons/hi";

export default function Organization() {
  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-[#374151]">Organization</h1>
        <p className="text-sm text-gray-500 mt-1">Manage your organization details</p>
      </div>

      <div className="bg-white rounded-xl border border-[#E5E7EB] p-6">
        <div className="flex items-center gap-4 mb-6">
          <div className="w-16 h-16 bg-[#2563EB] rounded-xl flex items-center justify-center text-white text-2xl font-bold">
            BD
          </div>
          <div>
            <h2 className="text-lg font-semibold text-[#374151]">BindassDeal Inc.</h2>
            <p className="text-sm text-gray-500">Technology Company</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[
            { icon: HiOutlineOfficeBuilding, label: "Company Name", value: "BindassDeal Inc." },
            { icon: HiOutlineGlobe, label: "Website", value: "www.bindassdeal.com" },
            { icon: HiOutlineMail, label: "Admin Email", value: "admin@company.com" },
            { icon: HiOutlinePhone, label: "Phone", value: "+91 98765 43210" },
          ].map((item) => (
            <div key={item.label} className="flex items-center gap-3 p-4 bg-gray-50 rounded-lg">
              <item.icon className="text-xl text-gray-400" />
              <div>
                <p className="text-xs text-gray-400">{item.label}</p>
                <p className="text-sm font-medium text-[#374151]">{item.value}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
