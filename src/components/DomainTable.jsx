import { useState } from "react";
import { domains } from "../mock/domains";
import {
  HiOutlinePlus,
  HiOutlineTrash,
  HiOutlineCheckCircle,
  HiOutlineDotsVertical,
} from "react-icons/hi";

const statusStyles = {
  verified: "bg-green-100 text-green-700",
  pending: "bg-yellow-100 text-yellow-700",
  failed: "bg-red-100 text-red-700",
};

const mxStyles = {
  configured: "bg-green-100 text-green-700",
  not_configured: "bg-gray-100 text-gray-600",
};

export default function DomainTable() {
  const [domainList, setDomainList] = useState(domains);
  const [showAdd, setShowAdd] = useState(false);
  const [newDomain, setNewDomain] = useState("");

  const handleAdd = () => {
    if (!newDomain.trim()) return;
    setDomainList([
      ...domainList,
      {
        id: Date.now(),
        name: newDomain.trim(),
        status: "pending",
        usersCount: 0,
        mxRecord: "not_configured",
        createdDate: new Date().toISOString().split("T")[0],
      },
    ]);
    setNewDomain("");
    setShowAdd(false);
  };

  const handleDelete = (id) => {
    setDomainList(domainList.filter((d) => d.id !== id));
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-lg font-semibold text-[#374151]">Domains</h2>
          <p className="text-sm text-gray-500">{domainList.length} domains configured</p>
        </div>
        <button
          onClick={() => setShowAdd(!showAdd)}
          className="flex items-center gap-1.5 px-4 py-2 bg-[#2563EB] text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors"
        >
          <HiOutlinePlus /> Add Domain
        </button>
      </div>

      {showAdd && (
        <div className="bg-white rounded-xl border border-[#E5E7EB] p-4 mb-4 flex items-center gap-3">
          <input
            type="text"
            placeholder="Enter domain name (e.g., example.com)"
            value={newDomain}
            onChange={(e) => setNewDomain(e.target.value)}
            className="flex-1 px-3 py-2 border border-[#E5E7EB] rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            onKeyDown={(e) => e.key === "Enter" && handleAdd()}
          />
          <button onClick={handleAdd} className="px-4 py-2 bg-[#2563EB] text-white rounded-lg text-sm font-medium hover:bg-blue-700">
            Add
          </button>
          <button onClick={() => setShowAdd(false)} className="px-4 py-2 bg-gray-100 text-[#374151] rounded-lg text-sm hover:bg-gray-200">
            Cancel
          </button>
        </div>
      )}

      <div className="bg-white rounded-xl border border-[#E5E7EB] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-gray-50 border-b border-[#E5E7EB]">
                <th className="py-3 px-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Domain Name</th>
                <th className="py-3 px-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Status</th>
                <th className="py-3 px-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Users Count</th>
                <th className="py-3 px-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">MX Record</th>
                <th className="py-3 px-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Created Date</th>
                <th className="py-3 px-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody>
              {domainList.map((domain) => (
                <tr key={domain.id} className="border-b border-[#E5E7EB] hover:bg-blue-50/50 transition-colors">
                  <td className="py-3 px-4">
                    <span className="text-sm font-medium text-[#374151]">{domain.name}</span>
                  </td>
                  <td className="py-3 px-4">
                    <span className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-medium capitalize ${statusStyles[domain.status]}`}>
                      {domain.status}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-sm text-gray-500">{domain.usersCount}</td>
                  <td className="py-3 px-4">
                    <span className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-medium ${mxStyles[domain.mxRecord]}`}>
                      {domain.mxRecord === "configured" ? "Configured" : "Not Configured"}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-sm text-gray-500">{domain.createdDate}</td>
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-2">
                      {domain.status !== "verified" && (
                        <button className="p-1.5 text-green-600 hover:bg-green-50 rounded-lg transition-colors" title="Verify">
                          <HiOutlineCheckCircle className="text-lg" />
                        </button>
                      )}
                      <button onClick={() => handleDelete(domain.id)} className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg transition-colors" title="Delete">
                        <HiOutlineTrash className="text-lg" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
