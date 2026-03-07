import { useState } from "react";
import useStore, { getDomainUserCount } from "../store/useStore";
import {
  HiOutlinePlus,
  HiOutlineTrash,
  HiOutlineCheckCircle,
  HiOutlineExclamation,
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
  const domains = useStore((s) => s.domains);
  const addDomain = useStore((s) => s.addDomain);
  const verifyDomain = useStore((s) => s.verifyDomain);
  const deleteDomain = useStore((s) => s.deleteDomain);
  const users = useStore((s) => s.users);

  const [showAdd, setShowAdd] = useState(false);
  const [newDomain, setNewDomain] = useState("");
  const [error, setError] = useState("");

  const handleAdd = () => {
    if (!newDomain.trim()) return;
    const success = addDomain(newDomain.trim());
    if (!success) {
      setError("Domain already exists");
      return;
    }
    setNewDomain("");
    setShowAdd(false);
    setError("");
  };

  const handleDelete = (id) => {
    const result = deleteDomain(id);
    if (result === false) {
      setError("Cannot delete domain with active users. Remove users first.");
      setTimeout(() => setError(""), 4000);
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-lg font-semibold text-[#374151]">Domains</h2>
          <p className="text-sm text-gray-500">{domains.length} domains configured</p>
        </div>
        <button
          onClick={() => { setShowAdd(!showAdd); setError(""); }}
          className="flex items-center gap-1.5 px-4 py-2 bg-[#2563EB] text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors"
        >
          <HiOutlinePlus /> Add Domain
        </button>
      </div>

      {error && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-600 flex items-center gap-2">
          <HiOutlineExclamation /> {error}
        </div>
      )}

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
          <button onClick={handleAdd} className="px-4 py-2 bg-[#2563EB] text-white rounded-lg text-sm font-medium hover:bg-blue-700">Add</button>
          <button onClick={() => { setShowAdd(false); setError(""); }} className="px-4 py-2 bg-gray-100 text-[#374151] rounded-lg text-sm hover:bg-gray-200">Cancel</button>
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
              {domains.map((domain) => {
                const userCount = getDomainUserCount(users, domain.name);
                return (
                  <tr key={domain.id} className="border-b border-[#E5E7EB] hover:bg-blue-50/50 transition-colors">
                    <td className="py-3 px-4">
                      <span className="text-sm font-medium text-[#374151]">{domain.name}</span>
                    </td>
                    <td className="py-3 px-4">
                      <span className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-medium capitalize ${statusStyles[domain.status]}`}>
                        {domain.status}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <span className="text-sm text-gray-500 font-medium">{userCount}</span>
                    </td>
                    <td className="py-3 px-4">
                      <span className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-medium ${mxStyles[domain.mxRecord]}`}>
                        {domain.mxRecord === "configured" ? "Configured" : "Not Configured"}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-sm text-gray-500">{domain.createdDate}</td>
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2">
                        {domain.status !== "verified" && (
                          <button onClick={() => verifyDomain(domain.id)} className="p-1.5 text-green-600 hover:bg-green-50 rounded-lg transition-colors" title="Verify Domain">
                            <HiOutlineCheckCircle className="text-lg" />
                          </button>
                        )}
                        <button onClick={() => handleDelete(domain.id)} className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg transition-colors" title="Delete">
                          <HiOutlineTrash className="text-lg" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
