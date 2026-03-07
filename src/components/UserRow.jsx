import { HiOutlineTrash, HiOutlineBan, HiOutlineCheckCircle } from "react-icons/hi";

const statusStyles = {
  active: "bg-green-50 text-green-600 border border-green-200",
  inactive: "bg-gray-50 text-gray-500 border border-gray-200",
  blocked: "bg-red-50 text-red-600 border border-red-200",
  expired: "bg-amber-50 text-amber-600 border border-amber-200",
};

const roleLabels = {
  super_admin: "Super Admin",
  admin: "Administrator",
  custom_admin: "Custom Admin",
  user: "User",
};

const avatarColors = [
  "bg-[var(--theme-light)] text-[var(--theme-primary)]", "bg-purple-50 text-purple-600", "bg-green-50 text-green-600", "bg-amber-50 text-amber-600",
  "bg-pink-50 text-pink-600", "bg-cyan-50 text-cyan-600", "bg-indigo-50 text-indigo-600", "bg-teal-50 text-teal-600",
];

export default function UserRow({ user, selected, onSelect, onDelete, onBlock, onActivate }) {
  const colorIndex = user.id % avatarColors.length;

  return (
    <tr className="border-b border-[#F3F4F6] hover:bg-[#F9FAFB] transition-colors">
      <td className="py-2.5 px-4">
        <input type="checkbox" checked={selected} onChange={() => onSelect(user.id)} className="rounded border-gray-300" />
      </td>
      <td className="py-2.5 px-4">
        <div className="flex items-center gap-2.5">
          <div className={`w-8 h-8 ${avatarColors[colorIndex]} rounded-full flex items-center justify-center text-[10px] font-semibold shrink-0`}>
            {user.avatar}
          </div>
          <div>
            <p className="text-[12px] font-medium text-[#374151]">{user.name}</p>
            <p className="text-[10px] text-gray-400">{user.email}</p>
          </div>
        </div>
      </td>
      <td className="py-2.5 px-4 text-[12px] text-gray-500">{user.lastLogin}</td>
      <td className="py-2.5 px-4 text-[12px] text-gray-500">{user.phone}</td>
      <td className="py-2.5 px-4 text-[12px] text-gray-500">{user.location}</td>
      <td className="py-2.5 px-4">
        <span className="text-[11px] text-gray-500">{roleLabels[user.role] || user.role}</span>
      </td>
      <td className="py-2.5 px-4">
        <span className={`inline-flex px-2 py-0.5 rounded-md text-[10px] font-medium capitalize ${statusStyles[user.status] || statusStyles.inactive}`}>
          {user.status}
        </span>
      </td>
      <td className="py-2.5 px-4">
        <div className="flex items-center gap-0.5">
          {user.status === "active" ? (
            <button onClick={() => onBlock(user.id)} className="p-1 text-amber-500 hover:bg-amber-50 rounded transition-colors" title="Block User">
              <HiOutlineBan className="text-sm" />
            </button>
          ) : (
            <button onClick={() => onActivate(user.id)} className="p-1 text-green-600 hover:bg-green-50 rounded transition-colors" title="Activate User">
              <HiOutlineCheckCircle className="text-sm" />
            </button>
          )}
          <button onClick={() => onDelete(user.id)} className="p-1 text-red-500 hover:bg-red-50 rounded transition-colors" title="Delete User">
            <HiOutlineTrash className="text-sm" />
          </button>
        </div>
      </td>
    </tr>
  );
}
