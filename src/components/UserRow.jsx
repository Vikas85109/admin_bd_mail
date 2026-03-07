import { HiOutlineTrash, HiOutlineBan, HiOutlineCheckCircle } from "react-icons/hi";

const statusStyles = {
  active: "bg-green-100 text-green-700",
  inactive: "bg-gray-100 text-gray-600",
  blocked: "bg-red-100 text-red-700",
  expired: "bg-yellow-100 text-yellow-700",
};

const roleLabels = {
  super_admin: "Super Admin",
  admin: "Administrator",
  custom_admin: "Custom Admin",
  user: "User",
};

const avatarColors = [
  "bg-blue-500", "bg-purple-500", "bg-green-500", "bg-orange-500",
  "bg-pink-500", "bg-cyan-500", "bg-indigo-500", "bg-teal-500",
];

export default function UserRow({ user, selected, onSelect, onDelete, onBlock, onActivate }) {
  const colorIndex = user.id % avatarColors.length;

  return (
    <tr className="border-b border-[#E5E7EB] hover:bg-blue-50/50 transition-colors">
      <td className="py-3 px-4">
        <input type="checkbox" checked={selected} onChange={() => onSelect(user.id)} className="rounded border-gray-300" />
      </td>
      <td className="py-3 px-4">
        <div className="flex items-center gap-3">
          <div className={`w-9 h-9 ${avatarColors[colorIndex]} rounded-full flex items-center justify-center text-white text-xs font-semibold shrink-0`}>
            {user.avatar}
          </div>
          <div>
            <p className="text-sm font-medium text-[#374151]">{user.name}</p>
            <p className="text-xs text-gray-400">{user.email}</p>
          </div>
        </div>
      </td>
      <td className="py-3 px-4 text-sm text-gray-500">{user.lastLogin}</td>
      <td className="py-3 px-4 text-sm text-gray-500">{user.phone}</td>
      <td className="py-3 px-4 text-sm text-gray-500">{user.location}</td>
      <td className="py-3 px-4">
        <span className="text-sm text-gray-600">{roleLabels[user.role] || user.role}</span>
      </td>
      <td className="py-3 px-4">
        <span className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-medium capitalize ${statusStyles[user.status] || statusStyles.inactive}`}>
          {user.status}
        </span>
      </td>
      <td className="py-3 px-4">
        <div className="flex items-center gap-1">
          {user.status === "active" ? (
            <button onClick={() => onBlock(user.id)} className="p-1.5 text-orange-500 hover:bg-orange-50 rounded-lg transition-colors" title="Block User">
              <HiOutlineBan className="text-base" />
            </button>
          ) : (
            <button onClick={() => onActivate(user.id)} className="p-1.5 text-green-600 hover:bg-green-50 rounded-lg transition-colors" title="Activate User">
              <HiOutlineCheckCircle className="text-base" />
            </button>
          )}
          <button onClick={() => onDelete(user.id)} className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg transition-colors" title="Delete User">
            <HiOutlineTrash className="text-base" />
          </button>
        </div>
      </td>
    </tr>
  );
}
