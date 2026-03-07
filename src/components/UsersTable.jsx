import { useState, useMemo } from "react";
import useStore from "../store/useStore";
import { filterOptions } from "../mock/users";
import UserRow from "./UserRow";
import FilterDropdown from "./FilterDropdown";
import {
  HiOutlinePlus,
  HiOutlineMail,
  HiOutlineDownload,
  HiOutlineUpload,
  HiOutlineTrash,
  HiOutlineSearch,
  HiOutlineChevronLeft,
  HiOutlineChevronRight,
  HiOutlineX,
} from "react-icons/hi";

const ITEMS_PER_PAGE = 8;

const filterMap = {
  "Super Administrator": (u) => u.role === "super_admin",
  "Administrators": (u) => u.role === "admin",
  "Custom Administrators": (u) => u.role === "custom_admin",
  "Active users": (u) => u.status === "active",
  "Inactive users": (u) => u.status === "inactive",
  "Blocked users": (u) => u.status === "blocked",
  "Expired users": (u) => u.status === "expired",
};

export default function UsersTable() {
  const users = useStore((s) => s.users);
  const domains = useStore((s) => s.domains);
  const addUser = useStore((s) => s.addUser);
  const deleteUser = useStore((s) => s.deleteUser);
  const bulkDeleteUsers = useStore((s) => s.bulkDeleteUsers);
  const blockUser = useStore((s) => s.blockUser);
  const activateUser = useStore((s) => s.activateUser);

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("");
  const [page, setPage] = useState(1);
  const [selectedIds, setSelectedIds] = useState(new Set());
  const [showAddModal, setShowAddModal] = useState(false);
  const [addError, setAddError] = useState("");
  const [newUser, setNewUser] = useState({ name: "", email: "", phone: "", location: "", role: "user" });

  const domainFilter = filter === "Domains";
  const [selectedDomain, setSelectedDomain] = useState("");

  const filtered = useMemo(() => {
    let result = users;
    if (domainFilter && selectedDomain) {
      result = result.filter((u) => u.email.endsWith(`@${selectedDomain}`));
    } else if (filter && filterMap[filter]) {
      result = result.filter(filterMap[filter]);
    }
    if (search) {
      const q = search.toLowerCase();
      result = result.filter(
        (u) =>
          u.name.toLowerCase().includes(q) ||
          u.email.toLowerCase().includes(q) ||
          u.phone.includes(q)
      );
    }
    return result;
  }, [users, search, filter, domainFilter, selectedDomain]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / ITEMS_PER_PAGE));
  const currentPage = Math.min(page, totalPages);
  const paginated = filtered.slice((currentPage - 1) * ITEMS_PER_PAGE, currentPage * ITEMS_PER_PAGE);

  const toggleSelect = (id) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  const toggleAll = () => {
    if (selectedIds.size === paginated.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(paginated.map((u) => u.id)));
    }
  };

  const handleAddUser = () => {
    if (!newUser.name.trim() || !newUser.email.trim()) {
      setAddError("Name and email are required");
      return;
    }
    const domain = newUser.email.split("@")[1];
    if (!domain || !domains.some((d) => d.name === domain)) {
      setAddError(`Domain "${domain || ""}" not found. Add the domain first.`);
      return;
    }
    if (users.some((u) => u.email === newUser.email)) {
      setAddError("A user with this email already exists");
      return;
    }
    addUser(newUser);
    setNewUser({ name: "", email: "", phone: "", location: "", role: "user" });
    setShowAddModal(false);
    setAddError("");
  };

  const handleBulkDelete = () => {
    bulkDeleteUsers([...selectedIds]);
    setSelectedIds(new Set());
  };

  const handleFilterSelect = (f) => {
    setFilter(f);
    setSelectedDomain("");
    setPage(1);
  };

  return (
    <div>
      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-4">
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => { setShowAddModal(true); setAddError(""); }}
            className="flex items-center gap-1.5 px-3.5 py-[7px] bg-[var(--theme-primary)] text-white rounded-md text-[12px] font-medium hover:bg-[var(--theme-hover)] transition-colors"
          >
            <HiOutlinePlus className="text-sm" /> Add User
          </button>
          <button className="flex items-center gap-1.5 px-3 py-[7px] bg-white border border-[#E5E7EB] rounded-md text-[12px] text-[#374151] hover:bg-[#F9FAFB] transition-colors">
            <HiOutlineMail className="text-sm text-gray-400" /> Invite
          </button>
          <button className="flex items-center gap-1.5 px-3 py-[7px] bg-white border border-[#E5E7EB] rounded-md text-[12px] text-[#374151] hover:bg-[#F9FAFB] transition-colors">
            <HiOutlineUpload className="text-sm text-gray-400" /> Import
          </button>
          <button className="flex items-center gap-1.5 px-3 py-[7px] bg-white border border-[#E5E7EB] rounded-md text-[12px] text-[#374151] hover:bg-[#F9FAFB] transition-colors">
            <HiOutlineDownload className="text-sm text-gray-400" /> Export
          </button>
          {selectedIds.size > 0 && (
            <button
              onClick={handleBulkDelete}
              className="flex items-center gap-1.5 px-3 py-[7px] bg-red-50 border border-red-200 rounded-md text-[12px] text-red-600 hover:bg-red-100 transition-colors"
            >
              <HiOutlineTrash className="text-sm" /> Delete ({selectedIds.size})
            </button>
          )}
        </div>
        <div className="flex items-center gap-2">
          <FilterDropdown options={filterOptions} selected={filter} onSelect={handleFilterSelect} />
          {domainFilter && (
            <select
              value={selectedDomain}
              onChange={(e) => { setSelectedDomain(e.target.value); setPage(1); }}
              className="px-2.5 py-[7px] border border-[#E5E7EB] rounded-md text-[12px] focus:outline-none focus:ring-1 focus:ring-[var(--theme-primary)]"
            >
              <option value="">All Domains</option>
              {domains.map((d) => (
                <option key={d.id} value={d.name}>{d.name}</option>
              ))}
            </select>
          )}
          <div className="relative">
            <HiOutlineSearch className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400 text-sm" />
            <input
              type="text"
              placeholder="Search users..."
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1); }}
              className="pl-8 pr-3 py-[7px] border border-[#E5E7EB] rounded-md text-[12px] w-52 focus:outline-none focus:ring-1 focus:ring-[var(--theme-primary)]"
            />
          </div>
        </div>
      </div>

      {/* Add User Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/30 z-50 flex items-center justify-center" onClick={() => setShowAddModal(false)}>
          <div className="bg-white rounded-lg shadow-xl w-full max-w-lg mx-4" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between px-5 py-4 border-b border-[#F3F4F6]">
              <h3 className="text-[14px] font-semibold text-[#1F2937]">Add New User</h3>
              <button onClick={() => setShowAddModal(false)} className="p-1 hover:bg-gray-100 rounded">
                <HiOutlineX className="text-gray-400 text-sm" />
              </button>
            </div>
            <div className="p-5">
              {addError && (
                <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-md text-[12px] text-red-600">{addError}</div>
              )}
              <div className="space-y-3">
                <input
                  type="text" placeholder="Full Name *"
                  value={newUser.name} onChange={(e) => setNewUser({ ...newUser, name: e.target.value })}
                  className="w-full px-3 py-2 border border-[#E5E7EB] rounded-md text-[13px] focus:outline-none focus:ring-1 focus:ring-[var(--theme-primary)]"
                />
                <div>
                  <input
                    type="email" placeholder="Email Address *"
                    value={newUser.email} onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
                    className="w-full px-3 py-2 border border-[#E5E7EB] rounded-md text-[13px] focus:outline-none focus:ring-1 focus:ring-[var(--theme-primary)]"
                  />
                  <p className="text-[11px] text-gray-400 mt-1">
                    Available: {domains.map((d) => d.name).join(", ")}
                  </p>
                </div>
                <input
                  type="text" placeholder="Phone Number"
                  value={newUser.phone} onChange={(e) => setNewUser({ ...newUser, phone: e.target.value })}
                  className="w-full px-3 py-2 border border-[#E5E7EB] rounded-md text-[13px] focus:outline-none focus:ring-1 focus:ring-[var(--theme-primary)]"
                />
                <input
                  type="text" placeholder="Location"
                  value={newUser.location} onChange={(e) => setNewUser({ ...newUser, location: e.target.value })}
                  className="w-full px-3 py-2 border border-[#E5E7EB] rounded-md text-[13px] focus:outline-none focus:ring-1 focus:ring-[var(--theme-primary)]"
                />
                <select
                  value={newUser.role} onChange={(e) => setNewUser({ ...newUser, role: e.target.value })}
                  className="w-full px-3 py-2 border border-[#E5E7EB] rounded-md text-[13px] focus:outline-none focus:ring-1 focus:ring-[var(--theme-primary)]"
                >
                  <option value="user">User</option>
                  <option value="admin">Administrator</option>
                  <option value="super_admin">Super Administrator</option>
                  <option value="custom_admin">Custom Administrator</option>
                </select>
              </div>
            </div>
            <div className="flex justify-end gap-2 px-5 py-4 border-t border-[#F3F4F6]">
              <button onClick={() => setShowAddModal(false)} className="px-4 py-2 bg-gray-100 text-[#374151] rounded-md text-[12px] hover:bg-gray-200">Cancel</button>
              <button onClick={handleAddUser} className="px-4 py-2 bg-[var(--theme-primary)] text-white rounded-md text-[12px] font-medium hover:bg-[var(--theme-hover)]">Add User</button>
            </div>
          </div>
        </div>
      )}

      {/* Table */}
      <div className="bg-white rounded-lg border border-[#E5E7EB] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-[#F9FAFB] border-b border-[#E5E7EB]">
                <th className="py-2.5 px-4 text-left">
                  <input type="checkbox" checked={paginated.length > 0 && selectedIds.size === paginated.length} onChange={toggleAll} className="rounded border-gray-300" />
                </th>
                <th className="py-2.5 px-4 text-left text-[10px] font-semibold text-gray-400 uppercase tracking-wider">Name & Email</th>
                <th className="py-2.5 px-4 text-left text-[10px] font-semibold text-gray-400 uppercase tracking-wider">Last Sign In</th>
                <th className="py-2.5 px-4 text-left text-[10px] font-semibold text-gray-400 uppercase tracking-wider">Phone</th>
                <th className="py-2.5 px-4 text-left text-[10px] font-semibold text-gray-400 uppercase tracking-wider">Location</th>
                <th className="py-2.5 px-4 text-left text-[10px] font-semibold text-gray-400 uppercase tracking-wider">Role</th>
                <th className="py-2.5 px-4 text-left text-[10px] font-semibold text-gray-400 uppercase tracking-wider">Status</th>
                <th className="py-2.5 px-4 text-left text-[10px] font-semibold text-gray-400 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody>
              {paginated.length === 0 ? (
                <tr><td colSpan={8} className="py-8 text-center text-[12px] text-gray-400">No users found</td></tr>
              ) : (
                paginated.map((user) => (
                  <UserRow
                    key={user.id}
                    user={user}
                    selected={selectedIds.has(user.id)}
                    onSelect={toggleSelect}
                    onDelete={deleteUser}
                    onBlock={blockUser}
                    onActivate={activateUser}
                  />
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex items-center justify-between px-4 py-2.5 border-t border-[#E5E7EB] bg-[#F9FAFB]">
          <p className="text-[11px] text-gray-500">
            {filtered.length > 0
              ? `Showing ${(currentPage - 1) * ITEMS_PER_PAGE + 1}-${Math.min(currentPage * ITEMS_PER_PAGE, filtered.length)} of ${filtered.length}`
              : "No users"}
          </p>
          <div className="flex items-center gap-0.5">
            <button onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={currentPage === 1} className="p-1 rounded hover:bg-gray-200 disabled:opacity-40 disabled:cursor-not-allowed transition-colors">
              <HiOutlineChevronLeft className="text-sm" />
            </button>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
              <button key={p} onClick={() => setPage(p)} className={`w-7 h-7 rounded text-[11px] font-medium transition-colors ${currentPage === p ? "bg-[var(--theme-primary)] text-white" : "hover:bg-gray-200 text-[#374151]"}`}>
                {p}
              </button>
            ))}
            <button onClick={() => setPage((p) => Math.min(totalPages, p + 1))} disabled={currentPage === totalPages} className="p-1 rounded hover:bg-gray-200 disabled:opacity-40 disabled:cursor-not-allowed transition-colors">
              <HiOutlineChevronRight className="text-sm" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
