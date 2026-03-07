import { useState } from "react";
import useStore, { getDomainUserCount } from "../store/useStore";
import {
  HiOutlinePlus,
  HiOutlineTrash,
  HiOutlineCheckCircle,
  HiOutlineExclamation,
} from "react-icons/hi";

const statusStyles = {
  verified: "bg-green-50 text-green-600 border border-green-200",
  pending: "bg-amber-50 text-amber-600 border border-amber-200",
  failed: "bg-red-50 text-red-600 border border-red-200",
};

const mxStyles = {
  configured: "bg-green-50 text-green-600 border border-green-200",
  not_configured: "bg-gray-50 text-gray-500 border border-gray-200",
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
      <div className="flex items-center justify-between mb-4">
        <span className="text-[12px] text-gray-400 bg-white px-2.5 py-1 rounded-md border border-[#E5E7EB]">
          {domains.length} domains configured
        </span>
        <button
          onClick={() => { setShowAdd(!showAdd); setError(""); }}
          className="flex items-center gap-1.5 px-3.5 py-[7px] bg-[var(--theme-primary)] text-white rounded-md text-[12px] font-medium hover:bg-[var(--theme-hover)] transition-colors"
        >
          <HiOutlinePlus className="text-sm" /> Add Domain
        </button>
      </div>

      {error && (
        <div className="mb-3 px-3 py-2.5 bg-red-50 border border-red-200 rounded-md text-[12px] text-red-600 flex items-center gap-2">
          <HiOutlineExclamation className="text-sm" /> {error}
        </div>
      )}

      {showAdd && (
        <div className="bg-white rounded-lg border border-[#E5E7EB] p-3.5 mb-3 flex items-center gap-2">
          <input
            type="text"
            placeholder="Enter domain name (e.g., example.com)"
            value={newDomain}
            onChange={(e) => setNewDomain(e.target.value)}
            className="flex-1 px-3 py-2 border border-[#E5E7EB] rounded-md text-[13px] focus:outline-none focus:ring-1 focus:ring-[var(--theme-primary)]"
            onKeyDown={(e) => e.key === "Enter" && handleAdd()}
          />
          <button onClick={handleAdd} className="px-3.5 py-2 bg-[var(--theme-primary)] text-white rounded-md text-[12px] font-medium hover:bg-[var(--theme-hover)]">Add</button>
          <button onClick={() => { setShowAdd(false); setError(""); }} className="px-3.5 py-2 bg-gray-100 text-[#374151] rounded-md text-[12px] hover:bg-gray-200">Cancel</button>
        </div>
      )}

      <div className="bg-white rounded-lg border border-[#E5E7EB] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-[#F9FAFB] border-b border-[#E5E7EB]">
                <th className="py-2.5 px-4 text-left text-[10px] font-semibold text-gray-400 uppercase tracking-wider">Domain Name</th>
                <th className="py-2.5 px-4 text-left text-[10px] font-semibold text-gray-400 uppercase tracking-wider">Status</th>
                <th className="py-2.5 px-4 text-left text-[10px] font-semibold text-gray-400 uppercase tracking-wider">Users</th>
                <th className="py-2.5 px-4 text-left text-[10px] font-semibold text-gray-400 uppercase tracking-wider">MX Record</th>
                <th className="py-2.5 px-4 text-left text-[10px] font-semibold text-gray-400 uppercase tracking-wider">Created</th>
                <th className="py-2.5 px-4 text-left text-[10px] font-semibold text-gray-400 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody>
              {domains.map((domain) => {
                const userCount = getDomainUserCount(users, domain.name);
                return (
                  <tr key={domain.id} className="border-b border-[#F3F4F6] hover:bg-[#F9FAFB] transition-colors">
                    <td className="py-2.5 px-4">
                      <span className="text-[12px] font-medium text-[#374151]">{domain.name}</span>
                    </td>
                    <td className="py-2.5 px-4">
                      <span className={`inline-flex px-2 py-0.5 rounded-md text-[10px] font-medium capitalize ${statusStyles[domain.status]}`}>
                        {domain.status}
                      </span>
                    </td>
                    <td className="py-2.5 px-4">
                      <span className="text-[12px] text-gray-500 font-medium">{userCount}</span>
                    </td>
                    <td className="py-2.5 px-4">
                      <span className={`inline-flex px-2 py-0.5 rounded-md text-[10px] font-medium ${mxStyles[domain.mxRecord]}`}>
                        {domain.mxRecord === "configured" ? "Configured" : "Not Configured"}
                      </span>
                    </td>
                    <td className="py-2.5 px-4 text-[12px] text-gray-500">{domain.createdDate}</td>
                    <td className="py-2.5 px-4">
                      <div className="flex items-center gap-1">
                        {domain.status !== "verified" && (
                          <button onClick={() => verifyDomain(domain.id)} className="p-1 text-green-600 hover:bg-green-50 rounded transition-colors" title="Verify">
                            <HiOutlineCheckCircle className="text-sm" />
                          </button>
                        )}
                        <button onClick={() => handleDelete(domain.id)} className="p-1 text-red-500 hover:bg-red-50 rounded transition-colors" title="Delete">
                          <HiOutlineTrash className="text-sm" />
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
