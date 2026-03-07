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
  HiOutlineEye,
  HiOutlineEyeOff,
  HiOutlineSave,
} from "react-icons/hi";

// Password strength calculator
function getPasswordStrength(password) {
  if (!password) return { score: 0, label: "", color: "", bars: [false, false, false, false] };
  let score = 0;
  if (password.length >= 8) score++;
  if (password.length >= 12) score++;
  if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score++;
  if (/\d/.test(password)) score++;
  if (/[^A-Za-z0-9]/.test(password)) score++;

  if (score <= 1) return { score: 1, label: "Weak", color: "text-red-500", barColor: "bg-red-500", bars: [true, false, false, false] };
  if (score === 2) return { score: 2, label: "Fair", color: "text-orange-500", barColor: "bg-orange-500", bars: [true, true, false, false] };
  if (score === 3) return { score: 3, label: "Good", color: "text-yellow-500", barColor: "bg-yellow-500", bars: [true, true, true, false] };
  return { score: 4, label: "Strong", color: "text-green-500", barColor: "bg-green-500", bars: [true, true, true, true] };
}

// Generate random password
function generatePassword() {
  const chars = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*";
  let pwd = "";
  for (let i = 0; i < 16; i++) pwd += chars[Math.floor(Math.random() * chars.length)];
  return pwd;
}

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
  const [newUser, setNewUser] = useState({ name: "", email: "", domain: "", password: "", confirmPassword: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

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
    if (!newUser.domain) {
      setAddError("Please select a domain");
      return;
    }
    if (!newUser.password) {
      setAddError("Password is required");
      return;
    }
    if (newUser.password !== newUser.confirmPassword) {
      setAddError("Passwords do not match");
      return;
    }
    const fullEmail = newUser.email.includes("@") ? newUser.email : `${newUser.email}@${newUser.domain}`;
    const domain = fullEmail.split("@")[1];
    if (!domain || !domains.some((d) => d.name === domain)) {
      setAddError(`Domain "${domain || ""}" not found. Add the domain first.`);
      return;
    }
    if (users.some((u) => u.email === fullEmail)) {
      setAddError("A user with this email already exists");
      return;
    }
    addUser({ name: newUser.name, email: fullEmail, phone: "", location: "", role: "user" });
    setNewUser({ name: "", email: "", domain: "", password: "", confirmPassword: "" });
    setShowAddModal(false);
    setShowPassword(false);
    setShowConfirmPassword(false);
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
      {showAddModal && (() => {
        const strength = getPasswordStrength(newUser.password);
        return (
          <div className="fixed inset-0 bg-black/30 z-50 flex items-center justify-center" onClick={() => setShowAddModal(false)}>
            <div className="bg-[#F8FAFC] rounded-xl shadow-2xl w-full max-w-xl mx-4" onClick={(e) => e.stopPropagation()}>
              <div className="px-6 pt-6 pb-1">
                <h3 className="text-[17px] font-bold text-[#1F2937]">Add New Client</h3>
                <p className="text-[12px] text-gray-400 mt-0.5">Add a new client to the system</p>
              </div>
              <div className="px-6 py-5">
                {addError && (
                  <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-md text-[12px] text-red-600">{addError}</div>
                )}
                <div className="space-y-4">
                  {/* Name */}
                  <div>
                    <label className="block text-[12px] font-semibold text-[#1F2937] mb-1.5">Name</label>
                    <input
                      type="text"
                      placeholder="e.g. John Doe"
                      value={newUser.name}
                      onChange={(e) => setNewUser({ ...newUser, name: e.target.value })}
                      className="w-full px-3.5 py-2.5 bg-white border border-[#E5E7EB] rounded-lg text-[13px] focus:outline-none focus:ring-2 focus:ring-[var(--theme-primary)] focus:border-[var(--theme-primary)] transition-shadow"
                    />
                  </div>

                  {/* Email Address */}
                  <div>
                    <label className="block text-[12px] font-semibold text-[#1F2937] mb-1.5">Email Address</label>
                    <input
                      type="email"
                      placeholder="admin@gmail.com"
                      value={newUser.email}
                      onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
                      className="w-full px-3.5 py-2.5 bg-white border border-[#E5E7EB] rounded-lg text-[13px] focus:outline-none focus:ring-2 focus:ring-[var(--theme-primary)] focus:border-[var(--theme-primary)] transition-shadow"
                    />
                  </div>

                  {/* Domain Dropdown */}
                  <div>
                    <label className="block text-[12px] font-semibold text-[#1F2937] mb-1.5">Domain</label>
                    <div className="relative">
                      <select
                        value={newUser.domain}
                        onChange={(e) => setNewUser({ ...newUser, domain: e.target.value })}
                        className="w-full px-3.5 py-2.5 bg-white border border-[#E5E7EB] rounded-lg text-[13px] focus:outline-none focus:ring-2 focus:ring-[var(--theme-primary)] focus:border-[var(--theme-primary)] transition-shadow appearance-none cursor-pointer"
                      >
                        <option value="">Select Domain</option>
                        {domains.map((d) => (
                          <option key={d.id} value={d.name}>{d.name}</option>
                        ))}
                      </select>
                      <svg className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                      </svg>
                    </div>
                  </div>

                  {/* Password + Confirm Password side by side */}
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <label className="text-[12px] font-semibold text-[#1F2937]">Password</label>
                        <button
                          type="button"
                          onClick={() => {
                            const pwd = generatePassword();
                            setNewUser({ ...newUser, password: pwd, confirmPassword: pwd });
                          }}
                          className="text-[11px] text-[var(--theme-primary)] hover:underline font-medium"
                        >
                          Generate password
                        </button>
                      </div>
                      <div className="relative">
                        <input
                          type={showPassword ? "text" : "password"}
                          placeholder="••••••••••"
                          value={newUser.password}
                          onChange={(e) => setNewUser({ ...newUser, password: e.target.value })}
                          className="w-full px-3.5 py-2.5 pr-10 bg-white border border-[#E5E7EB] rounded-lg text-[13px] focus:outline-none focus:ring-2 focus:ring-[var(--theme-primary)] focus:border-[var(--theme-primary)] transition-shadow"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                        >
                          {showPassword ? <HiOutlineEyeOff className="text-[15px]" /> : <HiOutlineEye className="text-[15px]" />}
                        </button>
                      </div>
                      {/* Strength meter */}
                      {newUser.password && (
                        <div className="mt-2">
                          <div className="flex gap-1">
                            {strength.bars.map((active, i) => (
                              <div key={i} className={`h-[5px] flex-1 rounded-full transition-colors ${active ? strength.barColor : "bg-gray-200"}`} />
                            ))}
                          </div>
                          <p className={`text-[11px] mt-1 font-medium ${strength.color}`}>{strength.label}</p>
                          {strength.score <= 2 && (
                            <p className="text-[11px] text-[var(--theme-primary)] mt-0.5">Password is easy to guess.</p>
                          )}
                        </div>
                      )}
                    </div>
                    <div>
                      <label className="block text-[12px] font-semibold text-[#1F2937] mb-1.5">Confirm Password</label>
                      <div className="relative">
                        <input
                          type={showConfirmPassword ? "text" : "password"}
                          placeholder="••••••••••"
                          value={newUser.confirmPassword}
                          onChange={(e) => setNewUser({ ...newUser, confirmPassword: e.target.value })}
                          className="w-full px-3.5 py-2.5 pr-10 bg-white border border-[#E5E7EB] rounded-lg text-[13px] focus:outline-none focus:ring-2 focus:ring-[var(--theme-primary)] focus:border-[var(--theme-primary)] transition-shadow"
                        />
                        <button
                          type="button"
                          onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                        >
                          {showConfirmPassword ? <HiOutlineEyeOff className="text-[15px]" /> : <HiOutlineEye className="text-[15px]" />}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <div className="flex justify-end gap-2.5 px-6 py-4 border-t border-[#E5E7EB]">
                <button
                  onClick={() => setShowAddModal(false)}
                  className="px-5 py-2.5 bg-white border border-[#E5E7EB] text-[#374151] rounded-lg text-[12px] font-medium hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleAddUser}
                  className="flex items-center gap-1.5 px-5 py-2.5 bg-[var(--theme-primary)] text-white rounded-lg text-[12px] font-medium hover:bg-[var(--theme-hover)] transition-colors"
                >
                  <HiOutlineSave className="text-sm" />
                  Create Client
                </button>
              </div>
            </div>
          </div>
        );
      })()}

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
