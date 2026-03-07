import { useState } from "react";
import useStore from "../store/useStore";
import {
  HiOutlinePlus,
  HiOutlineSearch,
  HiOutlinePencil,
  HiOutlineTrash,
  HiOutlineX,
  HiOutlineServer,
  HiOutlineEye,
  HiOutlineEyeOff,
  HiOutlineSave,
} from "react-icons/hi";

export default function Servers() {
  const servers = useStore((s) => s.servers);
  const addServer = useStore((s) => s.addServer);
  const updateServer = useStore((s) => s.updateServer);
  const deleteServer = useStore((s) => s.deleteServer);

  const [search, setSearch] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({ nickname: "", username: "", hostDomain: "", token: "" });
  const [error, setError] = useState("");
  const [showToken, setShowToken] = useState(false);

  const filtered = servers.filter((sv) => {
    if (!search) return true;
    const q = search.toLowerCase();
    return (
      sv.nickname.toLowerCase().includes(q) ||
      sv.username.toLowerCase().includes(q) ||
      sv.hostDomain.toLowerCase().includes(q)
    );
  });

  const openAdd = () => {
    setEditingId(null);
    setForm({ nickname: "", username: "", hostDomain: "", token: "" });
    setError("");
    setShowToken(false);
    setShowModal(true);
  };

  const openEdit = (server) => {
    setEditingId(server.id);
    setForm({ nickname: server.nickname, username: server.username, hostDomain: server.hostDomain, token: server.token || "" });
    setError("");
    setShowToken(false);
    setShowModal(true);
  };

  const handleSubmit = () => {
    if (!form.nickname.trim() || !form.username.trim() || !form.hostDomain.trim()) {
      setError("Nick Name, Username and Domain are required");
      return;
    }
    if (editingId) {
      updateServer(editingId, form);
    } else {
      addServer(form);
    }
    setShowModal(false);
    setForm({ nickname: "", username: "", hostDomain: "", token: "" });
    setEditingId(null);
    setError("");
  };

  return (
    <div>
      <div className="mb-5">
        <p className="text-[13px] text-gray-500">Manage cPanel servers and their configurations</p>
      </div>

      {/* Toolbar */}
      <div className="flex items-center justify-between mb-4">
        <div className="relative">
          <HiOutlineSearch className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400 text-sm" />
          <input
            type="text"
            placeholder="Search by name, username, or domain..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-8 pr-3 py-[7px] border border-[#E5E7EB] rounded-md text-[12px] w-80 focus:outline-none focus:ring-1 focus:ring-[var(--theme-primary)]"
          />
        </div>
        <button
          onClick={openAdd}
          className="flex items-center gap-1.5 px-3.5 py-[7px] bg-[var(--theme-primary)] text-white rounded-md text-[12px] font-medium hover:bg-[var(--theme-hover)] transition-colors"
        >
          <HiOutlinePlus className="text-sm" /> Add Server
        </button>
      </div>

      {/* Table */}
      <div className="bg-white rounded-lg border border-[#E5E7EB] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-[#F9FAFB] border-b border-[#E5E7EB]">
                <th className="py-2.5 px-4 text-left text-[10px] font-semibold text-gray-400 uppercase tracking-wider w-12">#</th>
                <th className="py-2.5 px-4 text-left text-[10px] font-semibold text-gray-400 uppercase tracking-wider">Nick Name</th>
                <th className="py-2.5 px-4 text-left text-[10px] font-semibold text-gray-400 uppercase tracking-wider">Username</th>
                <th className="py-2.5 px-4 text-left text-[10px] font-semibold text-gray-400 uppercase tracking-wider">Host Domain</th>
                <th className="py-2.5 px-4 text-left text-[10px] font-semibold text-gray-400 uppercase tracking-wider w-24">Action</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-12 text-center">
                    <HiOutlineServer className="mx-auto text-2xl text-gray-300 mb-2" />
                    <p className="text-[12px] text-gray-400">No servers found</p>
                  </td>
                </tr>
              ) : (
                filtered.map((server, idx) => (
                  <tr key={server.id} className="border-b border-[#F3F4F6] hover:bg-[#F9FAFB] transition-colors">
                    <td className="py-3 px-4 text-[12px] text-gray-400">{idx + 1}</td>
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 bg-[var(--theme-light)] rounded-lg flex items-center justify-center">
                          <HiOutlineServer className="text-[var(--theme-primary)] text-sm" />
                        </div>
                        <span className="text-[13px] font-medium text-[#1F2937]">{server.nickname}</span>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-[12px] text-gray-500 font-mono">{server.username}</td>
                    <td className="py-3 px-4">
                      <a
                        href={server.hostDomain}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[12px] text-[var(--theme-primary)] hover:underline"
                      >
                        {server.hostDomain}
                      </a>
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => openEdit(server)}
                          className="p-1.5 text-gray-400 hover:text-[var(--theme-primary)] hover:bg-[var(--theme-light)] rounded transition-colors"
                          title="Edit"
                        >
                          <HiOutlinePencil className="text-sm" />
                        </button>
                        <button
                          onClick={() => deleteServer(server.id)}
                          className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded transition-colors"
                          title="Delete"
                        >
                          <HiOutlineTrash className="text-sm" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Footer count */}
        <div className="flex items-center px-4 py-2.5 border-t border-[#E5E7EB] bg-[#F9FAFB]">
          <p className="text-[11px] text-gray-500">
            {filtered.length} server{filtered.length !== 1 ? "s" : ""}
          </p>
        </div>
      </div>

      {/* Add/Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/30 z-50 flex items-center justify-center" onClick={() => setShowModal(false)}>
          <div className="bg-[#F8FAFC] rounded-xl shadow-2xl w-full max-w-xl mx-4" onClick={(e) => e.stopPropagation()}>
            <div className="px-6 pt-6 pb-1">
              <h3 className="text-[17px] font-bold text-[#1F2937]">
                {editingId ? "Edit Server" : "Add New Server"}
              </h3>
              <p className="text-[12px] text-gray-400 mt-0.5">
                {editingId ? "Update cPanel server configuration" : "Add a new cPanel server configuration"}
              </p>
            </div>
            <div className="px-6 py-5">
              {error && (
                <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-md text-[12px] text-red-600">{error}</div>
              )}
              <div className="space-y-4">
                {/* Nick Name - full width */}
                <div>
                  <label className="block text-[12px] font-semibold text-[#1F2937] mb-1.5">Nick Name</label>
                  <input
                    type="text"
                    placeholder="e.g. Main Server"
                    value={form.nickname}
                    onChange={(e) => setForm({ ...form, nickname: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-white border border-[#E5E7EB] rounded-lg text-[13px] focus:outline-none focus:ring-2 focus:ring-[var(--theme-primary)] focus:border-[var(--theme-primary)] transition-shadow"
                  />
                </div>

                {/* Username + Domain - side by side */}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[12px] font-semibold text-[#1F2937] mb-1.5">Username</label>
                    <input
                      type="text"
                      placeholder="admin@gmail.com"
                      value={form.username}
                      onChange={(e) => setForm({ ...form, username: e.target.value })}
                      className="w-full px-3.5 py-2.5 bg-white border border-[#E5E7EB] rounded-lg text-[13px] focus:outline-none focus:ring-2 focus:ring-[var(--theme-primary)] focus:border-[var(--theme-primary)] transition-shadow"
                    />
                  </div>
                  <div>
                    <label className="block text-[12px] font-semibold text-[#1F2937] mb-1.5">Domain</label>
                    <input
                      type="text"
                      placeholder="e.g. example.com"
                      value={form.hostDomain}
                      onChange={(e) => setForm({ ...form, hostDomain: e.target.value })}
                      className="w-full px-3.5 py-2.5 bg-white border border-[#E5E7EB] rounded-lg text-[13px] focus:outline-none focus:ring-2 focus:ring-[var(--theme-primary)] focus:border-[var(--theme-primary)] transition-shadow"
                    />
                  </div>
                </div>

                {/* Token - with show/hide toggle */}
                <div>
                  <label className="block text-[12px] font-semibold text-[#1F2937] mb-1.5">Token</label>
                  <div className="relative">
                    <input
                      type={showToken ? "text" : "password"}
                      placeholder="cPanel API token"
                      value={form.token}
                      onChange={(e) => setForm({ ...form, token: e.target.value })}
                      className="w-full px-3.5 py-2.5 pr-10 bg-white border border-[#E5E7EB] rounded-lg text-[13px] focus:outline-none focus:ring-2 focus:ring-[var(--theme-primary)] focus:border-[var(--theme-primary)] transition-shadow"
                    />
                    <button
                      type="button"
                      onClick={() => setShowToken(!showToken)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                    >
                      {showToken ? <HiOutlineEyeOff className="text-[15px]" /> : <HiOutlineEye className="text-[15px]" />}
                    </button>
                  </div>
                </div>
              </div>
            </div>
            <div className="flex justify-end gap-2.5 px-6 py-4 border-t border-[#E5E7EB]">
              <button
                onClick={() => setShowModal(false)}
                className="px-5 py-2.5 bg-white border border-[#E5E7EB] text-[#374151] rounded-lg text-[12px] font-medium hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleSubmit}
                className="flex items-center gap-1.5 px-5 py-2.5 bg-[var(--theme-primary)] text-white rounded-lg text-[12px] font-medium hover:bg-[var(--theme-hover)] transition-colors"
              >
                <HiOutlineSave className="text-sm" />
                {editingId ? "Save Changes" : "Create Server"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
