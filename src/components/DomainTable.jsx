import { useState } from "react";
import useStore, { getDomainUserCount } from "../store/useStore";
import {
  HiOutlinePlus,
  HiOutlineTrash,
  HiOutlineCheckCircle,
  HiOutlineExclamation,
  HiOutlineSave,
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

  const servers = useStore((s) => s.servers);

  const [showAdd, setShowAdd] = useState(false);
  const [domainForm, setDomainForm] = useState({ domain: "", server: "", incomingServer: "", outgoingServer: "" });
  const [error, setError] = useState("");

  const openAdd = () => {
    setDomainForm({ domain: "", server: "", incomingServer: "", outgoingServer: "" });
    setError("");
    setShowAdd(true);
  };

  const handleAdd = () => {
    if (!domainForm.domain.trim()) {
      setError("Domain name is required");
      return;
    }
    const success = addDomain(domainForm.domain.trim());
    if (!success) {
      setError("Domain already exists");
      return;
    }
    setDomainForm({ domain: "", server: "", incomingServer: "", outgoingServer: "" });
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
          onClick={openAdd}
          className="flex items-center gap-1.5 px-3.5 py-[7px] bg-[var(--theme-primary)] text-white rounded-md text-[12px] font-medium hover:bg-[var(--theme-hover)] transition-colors"
        >
          <HiOutlinePlus className="text-sm" /> Add Domain
        </button>
      </div>

      {/* Delete error banner */}
      {error && !showAdd && (
        <div className="mb-3 px-3 py-2.5 bg-red-50 border border-red-200 rounded-md text-[12px] text-red-600 flex items-center gap-2">
          <HiOutlineExclamation className="text-sm" /> {error}
        </div>
      )}

      {/* Add Domain Modal */}
      {showAdd && (
        <div className="fixed inset-0 bg-black/30 z-50 flex items-center justify-center" onClick={() => setShowAdd(false)}>
          <div className="bg-[#F8FAFC] rounded-xl shadow-2xl w-full max-w-xl mx-4" onClick={(e) => e.stopPropagation()}>
            <div className="px-6 pt-6 pb-1">
              <h3 className="text-[17px] font-bold text-[#1F2937]">Add New Domain</h3>
              <p className="text-[12px] text-gray-400 mt-0.5">Add a new email domain configuration</p>
            </div>
            <div className="px-6 py-5">
              {error && (
                <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-md text-[12px] text-red-600">{error}</div>
              )}
              <div className="space-y-4">
                {/* Domain */}
                <div>
                  <label className="block text-[12px] font-semibold text-[#1F2937] mb-1.5">Domain</label>
                  <input
                    type="text"
                    placeholder="e.g. example.com"
                    value={domainForm.domain}
                    onChange={(e) => setDomainForm({ ...domainForm, domain: e.target.value })}
                    onKeyDown={(e) => e.key === "Enter" && handleAdd()}
                    className="w-full px-3.5 py-2.5 bg-white border border-[#E5E7EB] rounded-lg text-[13px] focus:outline-none focus:ring-2 focus:ring-[var(--theme-primary)] focus:border-[var(--theme-primary)] transition-shadow"
                  />
                </div>

                {/* Server Dropdown */}
                <div>
                  <label className="block text-[12px] font-semibold text-[#1F2937] mb-1.5">Server</label>
                  <div className="relative">
                    <select
                      value={domainForm.server}
                      onChange={(e) => setDomainForm({ ...domainForm, server: e.target.value })}
                      className="w-full px-3.5 py-2.5 bg-white border border-[#E5E7EB] rounded-lg text-[13px] focus:outline-none focus:ring-2 focus:ring-[var(--theme-primary)] focus:border-[var(--theme-primary)] transition-shadow appearance-none cursor-pointer"
                    >
                      <option value="">Select a server</option>
                      {servers.map((sv) => (
                        <option key={sv.id} value={sv.id}>{sv.nickname} — {sv.hostDomain}</option>
                      ))}
                    </select>
                    <svg className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                  </div>
                </div>

                {/* Incoming Server + Outgoing Server side by side */}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[12px] font-semibold text-[#1F2937] mb-1.5">Incoming Server</label>
                    <input
                      type="text"
                      placeholder="e.g. mail.example.com"
                      value={domainForm.incomingServer}
                      onChange={(e) => setDomainForm({ ...domainForm, incomingServer: e.target.value })}
                      className="w-full px-3.5 py-2.5 bg-white border border-[#E5E7EB] rounded-lg text-[13px] focus:outline-none focus:ring-2 focus:ring-[var(--theme-primary)] focus:border-[var(--theme-primary)] transition-shadow"
                    />
                  </div>
                  <div>
                    <label className="block text-[12px] font-semibold text-[#1F2937] mb-1.5">Outgoing Server</label>
                    <input
                      type="text"
                      placeholder="e.g. smtp.example.com"
                      value={domainForm.outgoingServer}
                      onChange={(e) => setDomainForm({ ...domainForm, outgoingServer: e.target.value })}
                      className="w-full px-3.5 py-2.5 bg-white border border-[#E5E7EB] rounded-lg text-[13px] focus:outline-none focus:ring-2 focus:ring-[var(--theme-primary)] focus:border-[var(--theme-primary)] transition-shadow"
                    />
                  </div>
                </div>
              </div>
            </div>
            <div className="flex justify-end gap-2.5 px-6 py-4 border-t border-[#E5E7EB]">
              <button
                onClick={() => setShowAdd(false)}
                className="px-5 py-2.5 bg-white border border-[#E5E7EB] text-[#374151] rounded-lg text-[12px] font-medium hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleAdd}
                className="flex items-center gap-1.5 px-5 py-2.5 bg-[var(--theme-primary)] text-white rounded-lg text-[12px] font-medium hover:bg-[var(--theme-hover)] transition-colors"
              >
                <HiOutlineSave className="text-sm" />
                Create Domain
              </button>
            </div>
          </div>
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
