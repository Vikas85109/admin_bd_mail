import { useState, useMemo } from "react";
import useStore from "../store/useStore";
import {
  HiOutlinePlus,
  HiOutlineSearch,
  HiOutlinePencil,
  HiOutlineTrash,
  HiOutlineMail,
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

function generatePassword() {
  const chars = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*";
  let pwd = "";
  for (let i = 0; i < 16; i++) pwd += chars[Math.floor(Math.random() * chars.length)];
  return pwd;
}

const statusOptions = ["All Status", "Active", "Inactive", "Blocked", "Expired"];

const statusStyles = {
  active: "bg-green-50 text-green-600 border border-green-200",
  inactive: "bg-gray-50 text-gray-500 border border-gray-200",
  blocked: "bg-red-50 text-red-600 border border-red-200",
  expired: "bg-amber-50 text-amber-600 border border-amber-200",
};

export default function MailSettings() {
  const users = useStore((s) => s.users);
  const domains = useStore((s) => s.domains);
  const addUser = useStore((s) => s.addUser);
  const updateUser = useStore((s) => s.updateUser);
  const deleteUser = useStore((s) => s.deleteUser);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All Status");
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({ name: "", email: "", domain: "", password: "", confirmPassword: "" });
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [sortField, setSortField] = useState(null);
  const [sortDir, setSortDir] = useState("asc");

  const filtered = useMemo(() => {
    let result = users;
    if (statusFilter !== "All Status") {
      result = result.filter((u) => u.status === statusFilter.toLowerCase());
    }
    if (search) {
      const q = search.toLowerCase();
      result = result.filter(
        (u) => u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q)
      );
    }
    if (sortField) {
      result = [...result].sort((a, b) => {
        const aVal = (a[sortField] || "").toLowerCase();
        const bVal = (b[sortField] || "").toLowerCase();
        return sortDir === "asc" ? aVal.localeCompare(bVal) : bVal.localeCompare(aVal);
      });
    }
    return result;
  }, [users, search, statusFilter, sortField, sortDir]);

  const toggleSort = (field) => {
    if (sortField === field) {
      setSortDir(sortDir === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortDir("asc");
    }
  };

  const openAdd = () => {
    setEditingId(null);
    setForm({ name: "", email: "", domain: "", password: "", confirmPassword: "" });
    setError("");
    setShowPassword(false);
    setShowConfirmPassword(false);
    setShowModal(true);
  };

  const openEdit = (user) => {
    setEditingId(user.id);
    const emailParts = user.email.split("@");
    setForm({ name: user.name, email: user.email, domain: emailParts[1] || "", password: "", confirmPassword: "" });
    setError("");
    setShowPassword(false);
    setShowConfirmPassword(false);
    setShowModal(true);
  };

  const handleSubmit = () => {
    if (!form.name.trim() || !form.email.trim()) {
      setError("Name and email are required");
      return;
    }
    if (!editingId) {
      if (!form.domain) {
        setError("Please select a domain");
        return;
      }
      if (!form.password) {
        setError("Password is required");
        return;
      }
      if (form.password !== form.confirmPassword) {
        setError("Passwords do not match");
        return;
      }
      const fullEmail = form.email.includes("@") ? form.email : `${form.email}@${form.domain}`;
      const domain = fullEmail.split("@")[1];
      if (!domain || !domains.some((d) => d.name === domain)) {
        setError(`Domain "${domain || ""}" not found. Add the domain first.`);
        return;
      }
      if (users.some((u) => u.email === fullEmail)) {
        setError("A user with this email already exists");
        return;
      }
      addUser({ name: form.name, email: fullEmail, phone: "", location: "", role: "user" });
    } else {
      updateUser(editingId, { name: form.name, email: form.email });
    }
    setShowModal(false);
    setForm({ name: "", email: "", domain: "", password: "", confirmPassword: "" });
    setEditingId(null);
    setError("");
  };

  const SortIcon = ({ field }) => (
    <button onClick={() => toggleSort(field)} className="ml-1 text-gray-400 hover:text-gray-600">
      <svg className="w-3 h-3 inline" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16V4m0 0L3 8m4-4l4 4m6 0v12m0 0l4-4m-4 4l-4-4" />
      </svg>
    </button>
  );

  const strength = getPasswordStrength(form.password);

  return (
    <div>
      <div className="mb-5 flex items-center justify-between">
        <div>
          <p className="text-[13px] text-gray-500">Manage email addresses and specific statuses</p>
        </div>
        <button
          onClick={openAdd}
          className="flex items-center gap-1.5 px-3.5 py-[7px] bg-[var(--theme-primary)] text-white rounded-md text-[12px] font-medium hover:bg-[var(--theme-hover)] transition-colors"
        >
          <HiOutlinePlus className="text-sm" /> Add Email
        </button>
      </div>

      {/* Search + Status Filter */}
      <div className="bg-white rounded-lg border border-[#E5E7EB] p-4 mb-4">
        <div className="flex items-center gap-3">
          <div className="relative flex-1">
            <HiOutlineSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm" />
            <input
              type="text"
              placeholder="Search by email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-2.5 border border-[#E5E7EB] rounded-lg text-[13px] focus:outline-none focus:ring-2 focus:ring-[var(--theme-primary)] focus:border-[var(--theme-primary)] transition-shadow"
            />
          </div>
          <div className="relative">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3.5 py-2.5 bg-white border border-[#E5E7EB] rounded-lg text-[13px] focus:outline-none focus:ring-2 focus:ring-[var(--theme-primary)] focus:border-[var(--theme-primary)] transition-shadow appearance-none cursor-pointer pr-9"
            >
              {statusOptions.map((opt) => (
                <option key={opt} value={opt}>{opt}</option>
              ))}
            </select>
            <svg className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-lg border border-[#E5E7EB] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-[#F9FAFB] border-b border-[#E5E7EB]">
                <th className="py-2.5 px-4 text-left text-[10px] font-semibold text-gray-400 uppercase tracking-wider w-12">#</th>
                <th className="py-2.5 px-4 text-left text-[10px] font-semibold text-gray-400 uppercase tracking-wider">
                  Full Name <SortIcon field="name" />
                </th>
                <th className="py-2.5 px-4 text-left text-[10px] font-semibold text-gray-400 uppercase tracking-wider">
                  Email <SortIcon field="email" />
                </th>
                <th className="py-2.5 px-4 text-left text-[10px] font-semibold text-gray-400 uppercase tracking-wider">
                  Status <SortIcon field="status" />
                </th>
                <th className="py-2.5 px-4 text-left text-[10px] font-semibold text-gray-400 uppercase tracking-wider w-24">Action</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-12 text-center">
                    <HiOutlineMail className="mx-auto text-2xl text-gray-300 mb-2" />
                    <p className="text-[12px] text-gray-400">No emails found</p>
                  </td>
                </tr>
              ) : (
                filtered.map((user, idx) => (
                  <tr key={user.id} className="border-b border-[#F3F4F6] hover:bg-[#F9FAFB] transition-colors">
                    <td className="py-3 px-4 text-[12px] text-gray-400">{idx + 1}</td>
                    <td className="py-3 px-4 text-[13px] font-medium text-[#1F2937]">{user.name}</td>
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2">
                        <span className="w-5 h-5 rounded-full bg-green-100 flex items-center justify-center">
                          <span className="text-green-600 text-[10px] font-bold">@</span>
                        </span>
                        <span className="text-[12px] text-gray-600">{user.email}</span>
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <span className={`inline-flex px-2.5 py-0.5 rounded-md text-[10px] font-medium capitalize ${statusStyles[user.status] || statusStyles.inactive}`}>
                        {user.status === "active" ? "Active" : user.status === "blocked" ? "Blocked" : user.status === "expired" ? "Expired" : "Inactive"}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => openEdit(user)}
                          className="p-1.5 text-gray-400 hover:text-[var(--theme-primary)] hover:bg-[var(--theme-light)] rounded transition-colors"
                          title="Edit"
                        >
                          <HiOutlinePencil className="text-sm" />
                        </button>
                        <button
                          onClick={() => deleteUser(user.id)}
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
            {filtered.length} email{filtered.length !== 1 ? "s" : ""}
          </p>
        </div>
      </div>

      {/* Add/Edit Email Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/30 z-50 flex items-center justify-center" onClick={() => setShowModal(false)}>
          <div className="bg-[#F8FAFC] rounded-xl shadow-2xl w-full max-w-xl mx-4" onClick={(e) => e.stopPropagation()}>
            <div className="px-6 pt-6 pb-1">
              <h3 className="text-[17px] font-bold text-[#1F2937]">
                {editingId ? "Edit Email" : "Add New Email"}
              </h3>
              <p className="text-[12px] text-gray-400 mt-0.5">
                {editingId ? "Update email account details" : "Add a new email account to the system"}
              </p>
            </div>
            <div className="px-6 py-5">
              {error && (
                <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-md text-[12px] text-red-600">{error}</div>
              )}
              <div className="space-y-4">
                {/* Name */}
                <div>
                  <label className="block text-[12px] font-semibold text-[#1F2937] mb-1.5">Full Name</label>
                  <input
                    type="text"
                    placeholder="e.g. John Doe"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-white border border-[#E5E7EB] rounded-lg text-[13px] focus:outline-none focus:ring-2 focus:ring-[var(--theme-primary)] focus:border-[var(--theme-primary)] transition-shadow"
                  />
                </div>

                {/* Email Address */}
                <div>
                  <label className="block text-[12px] font-semibold text-[#1F2937] mb-1.5">Email Address</label>
                  <input
                    type="email"
                    placeholder="admin@gmail.com"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-white border border-[#E5E7EB] rounded-lg text-[13px] focus:outline-none focus:ring-2 focus:ring-[var(--theme-primary)] focus:border-[var(--theme-primary)] transition-shadow"
                  />
                </div>

                {/* Domain Dropdown (only for add) */}
                {!editingId && (
                  <div>
                    <label className="block text-[12px] font-semibold text-[#1F2937] mb-1.5">Domain</label>
                    <div className="relative">
                      <select
                        value={form.domain}
                        onChange={(e) => setForm({ ...form, domain: e.target.value })}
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
                )}

                {/* Password + Confirm Password (only for add) */}
                {!editingId && (
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <label className="text-[12px] font-semibold text-[#1F2937]">Password</label>
                        <button
                          type="button"
                          onClick={() => {
                            const pwd = generatePassword();
                            setForm({ ...form, password: pwd, confirmPassword: pwd });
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
                          value={form.password}
                          onChange={(e) => setForm({ ...form, password: e.target.value })}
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
                      {form.password && (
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
                          value={form.confirmPassword}
                          onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })}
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
                )}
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
                {editingId ? "Save Changes" : "Create Email"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
