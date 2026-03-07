import { NavLink } from "react-router-dom";
import useStore from "../store/useStore";
import {
  HiOutlineViewGrid,
  HiOutlineOfficeBuilding,
  HiOutlineGlobe,
  HiOutlineUsers,
  HiOutlineUserGroup,
  HiOutlineCog,
  HiOutlineShieldCheck,
  HiOutlineDatabase,
  HiOutlineDocumentText,
  HiOutlineChartBar,
  HiOutlineAdjustments,
  HiOutlineChevronLeft,
  HiOutlineChevronRight,
  HiOutlineMail,
} from "react-icons/hi";

const menuItems = [
  { label: "Dashboard", icon: HiOutlineViewGrid, path: "/" },
  { label: "Organization", icon: HiOutlineOfficeBuilding, path: "/organization" },
  { label: "Domains", icon: HiOutlineGlobe, path: "/domains" },
  { label: "Users", icon: HiOutlineUsers, path: "/users" },
  { label: "Groups", icon: HiOutlineUserGroup, path: "/groups" },
  { label: "Mail Settings", icon: HiOutlineCog, path: "/mail-settings" },
  { label: "Security & Compliance", icon: HiOutlineShieldCheck, path: "/security" },
  { label: "Data Migration", icon: HiOutlineDatabase, path: "/migration" },
  { label: "Logs", icon: HiOutlineDocumentText, path: "/logs" },
  { label: "Reports", icon: HiOutlineChartBar, path: "/reports" },
  { label: "Settings", icon: HiOutlineAdjustments, path: "/settings" },
];

export default function Sidebar() {
  const collapsed = useStore((s) => s.sidebarCollapsed);
  const toggleSidebar = useStore((s) => s.toggleSidebar);
  const users = useStore((s) => s.users);
  const domains = useStore((s) => s.domains);
  const groups = useStore((s) => s.groups);

  const badgeCounts = {
    "/users": users.length,
    "/domains": domains.length,
    "/groups": groups.length,
  };

  return (
    <aside
      className={`fixed left-0 top-0 h-screen bg-[#111827] text-white flex flex-col transition-all duration-300 z-50 ${
        collapsed ? "w-16" : "w-60"
      }`}
    >
      <div className="flex items-center justify-between px-4 h-16 border-b border-gray-700">
        {!collapsed && (
          <div className="flex items-center gap-2">
            <HiOutlineMail className="text-2xl text-blue-400" />
            <span className="font-bold text-lg">Zoho Mail</span>
          </div>
        )}
        <button
          onClick={toggleSidebar}
          className="p-1.5 rounded-lg hover:bg-gray-700 transition-colors text-gray-400 hover:text-white"
        >
          {collapsed ? <HiOutlineChevronRight /> : <HiOutlineChevronLeft />}
        </button>
      </div>

      <nav className="flex-1 py-4 overflow-y-auto">
        {menuItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            end={item.path === "/"}
            className={({ isActive }) =>
              `flex items-center gap-3 px-4 py-2.5 mx-2 rounded-lg transition-all duration-200 group ${
                isActive
                  ? "bg-blue-600 text-white"
                  : "text-gray-400 hover:bg-gray-800 hover:text-white"
              }`
            }
          >
            <item.icon className="text-xl flex-shrink-0" />
            {!collapsed && (
              <span className="text-sm font-medium whitespace-nowrap flex-1">
                {item.label}
              </span>
            )}
            {!collapsed && badgeCounts[item.path] !== undefined && (
              <span className="text-xs bg-gray-700 text-gray-300 px-1.5 py-0.5 rounded-md">
                {badgeCounts[item.path]}
              </span>
            )}
          </NavLink>
        ))}
      </nav>

      <div className="px-4 py-3 border-t border-gray-700">
        {!collapsed && (
          <p className="text-xs text-gray-500">Admin Console v1.0</p>
        )}
      </div>
    </aside>
  );
}
