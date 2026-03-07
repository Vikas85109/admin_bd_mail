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
  HiOutlineServer,
  HiOutlineDatabase,
  HiOutlineDocumentText,
  HiOutlineChartBar,
  HiOutlineAdjustments,
  HiOutlineChevronLeft,
  HiOutlineChevronRight,
  HiOutlineMail,
} from "react-icons/hi";

const sections = [
  {
    items: [
      { label: "Dashboard", icon: HiOutlineViewGrid, path: "/" },
      { label: "Organization", icon: HiOutlineOfficeBuilding, path: "/organization" },
    ],
  },
  {
    title: "EMAIL ADMIN",
    items: [
      { label: "Emails", icon: HiOutlineMail, path: "/mail-settings" },
      { label: "Domains", icon: HiOutlineGlobe, path: "/domains", badge: "domains" },
      { label: "Users", icon: HiOutlineUsers, path: "/users", badge: "users" },
      { label: "Groups", icon: HiOutlineUserGroup, path: "/groups", badge: "groups" },
    ],
  },
  {
    title: "INFRASTRUCTURE",
    items: [
      { label: "Servers", icon: HiOutlineServer, path: "/servers", badge: "servers" },
      { label: "Security", icon: HiOutlineShieldCheck, path: "/security" },
      { label: "Data Migration", icon: HiOutlineDatabase, path: "/migration" },
    ],
  },
  {
    title: "MONITORING",
    items: [
      { label: "Logs", icon: HiOutlineDocumentText, path: "/logs" },
      { label: "Reports", icon: HiOutlineChartBar, path: "/reports" },
      { label: "Settings", icon: HiOutlineAdjustments, path: "/settings" },
    ],
  },
];

export default function Sidebar() {
  const collapsed = useStore((s) => s.sidebarCollapsed);
  const toggleSidebar = useStore((s) => s.toggleSidebar);
  const sidebarMode = useStore((s) => s.sidebarMode);
  const users = useStore((s) => s.users);
  const domains = useStore((s) => s.domains);
  const groups = useStore((s) => s.groups);
  const servers = useStore((s) => s.servers);

  const dark = sidebarMode === "dark";

  const badgeCounts = {
    users: users.length,
    domains: domains.length,
    groups: groups.length,
    servers: servers.length,
  };

  return (
    <aside
      className={`fixed left-0 top-0 h-screen flex flex-col transition-all duration-200 z-50 ${
        collapsed ? "w-[60px]" : "w-[240px]"
      } ${
        dark
          ? "bg-[#1F2937] border-r border-[#374151]"
          : "bg-white border-r border-[#E5E7EB]"
      }`}
    >
      {/* Logo */}
      <div className={`flex items-center h-14 px-3 shrink-0 ${dark ? "border-b border-[#374151]" : "border-b border-[#E5E7EB]"}`}>
        {!collapsed ? (
          <div className="flex items-center justify-between w-full">
            <div className="flex items-center gap-2.5">
              <img src="/logo.png" alt="BD Digital" className="w-8 h-8 object-contain" />
              <div className="leading-tight">
                <span className={`text-[13px] font-bold tracking-tight ${dark ? "text-white" : "text-[#1F2937]"}`}>BD Digital</span>
                <p className={`text-[10px] -mt-0.5 ${dark ? "text-gray-500" : "text-gray-400"}`}>Mail Admin</p>
              </div>
            </div>
            <button onClick={toggleSidebar} className={`p-1 rounded transition-colors ${dark ? "hover:bg-[#374151] text-gray-500 hover:text-gray-300" : "hover:bg-gray-100 text-gray-400 hover:text-gray-600"}`}>
              <HiOutlineChevronLeft className="text-sm" />
            </button>
          </div>
        ) : (
          <div className="flex flex-col items-center w-full gap-1">
            <img src="/logo.png" alt="BD Digital" className="w-8 h-8 object-contain" />
            <button onClick={toggleSidebar} className={`p-0.5 rounded transition-colors ${dark ? "hover:bg-[#374151] text-gray-500 hover:text-gray-300" : "hover:bg-gray-100 text-gray-400 hover:text-gray-600"}`}>
              <HiOutlineChevronRight className="text-xs" />
            </button>
          </div>
        )}
      </div>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto sidebar-nav py-2">
        {sections.map((section, sIdx) => (
          <div key={sIdx} className={sIdx > 0 ? "mt-1" : ""}>
            {section.title && !collapsed && (
              <p className={`px-4 pt-3 pb-1.5 text-[10px] font-semibold tracking-widest ${dark ? "text-gray-600" : "text-gray-400"}`}>
                {section.title}
              </p>
            )}
            {section.title && collapsed && sIdx > 0 && (
              <div className={`mx-3 my-2 border-t ${dark ? "border-[#374151]" : "border-gray-100"}`} />
            )}
            {section.items.map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.path === "/"}
                className={({ isActive }) =>
                  `flex items-center gap-2.5 mx-2 rounded-md transition-all duration-150 group relative ${
                    collapsed ? "px-2 py-2 justify-center" : "px-3 py-[7px]"
                  } ${
                    isActive
                      ? dark
                        ? "bg-[var(--theme-primary)]/15 text-[var(--theme-primary)] font-medium"
                        : "bg-[var(--theme-light)] text-[var(--theme-primary)] font-medium"
                      : dark
                        ? "text-gray-400 hover:bg-[#374151] hover:text-gray-200"
                        : "text-[#6B7280] hover:bg-gray-50 hover:text-[#374151]"
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    {isActive && (
                      <div className="absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-5 bg-[var(--theme-primary)] rounded-r-full" />
                    )}
                    <item.icon className={`text-[17px] flex-shrink-0 ${isActive ? "text-[var(--theme-primary)]" : ""}`} />
                    {!collapsed && (
                      <span className="text-[13px] whitespace-nowrap flex-1">{item.label}</span>
                    )}
                    {!collapsed && item.badge && badgeCounts[item.badge] !== undefined && (
                      <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-medium ${
                        isActive
                          ? "bg-[var(--theme-light)] text-[var(--theme-primary)]"
                          : dark
                            ? "bg-[#374151] text-gray-500"
                            : "bg-gray-100 text-gray-500"
                      }`}>
                        {badgeCounts[item.badge]}
                      </span>
                    )}
                    {collapsed && (
                      <div className="absolute left-full ml-2 px-2 py-1 bg-[#1F2937] text-white text-xs rounded-md whitespace-nowrap opacity-0 pointer-events-none group-hover:opacity-100 transition-opacity z-50 shadow-lg">
                        {item.label}
                      </div>
                    )}
                  </>
                )}
              </NavLink>
            ))}
          </div>
        ))}
      </nav>

      {/* Footer */}
      {!collapsed && (
        <div className={`px-4 py-3 shrink-0 ${dark ? "border-t border-[#374151]" : "border-t border-[#E5E7EB]"}`}>
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 bg-green-400 rounded-full" />
            <p className={`text-[11px] ${dark ? "text-gray-500" : "text-gray-400"}`}>System Operational</p>
          </div>
        </div>
      )}
    </aside>
  );
}
