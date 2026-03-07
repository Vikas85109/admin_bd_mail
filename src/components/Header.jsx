import { useState, useRef, useEffect, useCallback } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import useStore, { globalSearch } from "../store/useStore";
import {
  HiOutlineSearch,
  HiOutlineBell,
  HiOutlineQuestionMarkCircle,
  HiOutlineChevronDown,
  HiOutlineUser,
  HiOutlineCog,
  HiOutlineLogout,
  HiOutlineGlobe,
  HiOutlineUserGroup,
  HiOutlineDocumentText,
} from "react-icons/hi";

const pageTitles = {
  "/": "Dashboard",
  "/organization": "Organization",
  "/domains": "Domains",
  "/users": "Users",
  "/groups": "Groups",
  "/mail-settings": "Mail Settings",
  "/security": "Security & Compliance",
  "/servers": "Servers",
  "/migration": "Data Migration",
  "/logs": "Logs",
  "/reports": "Reports",
  "/settings": "Settings",
};

export default function Header() {
  const [showDropdown, setShowDropdown] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState(null);
  const [showSearch, setShowSearch] = useState(false);
  const users = useStore((s) => s.users);
  const domains = useStore((s) => s.domains);
  const groups = useStore((s) => s.groups);
  const logs = useStore((s) => s.logs);
  const navigate = useNavigate();
  const location = useLocation();
  const searchRef = useRef(null);
  const debounceRef = useRef(null);

  const recentLogCount = Math.min(logs.filter((l) => l.datetime.startsWith("Today")).length, 9);
  const currentPage = pageTitles[location.pathname] || "Dashboard";

  const handleSearch = useCallback(
    (query) => {
      setSearchQuery(query);
      if (debounceRef.current) clearTimeout(debounceRef.current);
      debounceRef.current = setTimeout(() => {
        if (query.length >= 2) {
          const results = globalSearch(users, domains, groups, logs, query);
          const hasResults =
            results.users.length || results.domains.length || results.groups.length || results.logs.length;
          setSearchResults(hasResults ? results : null);
          setShowSearch(hasResults);
        } else {
          setSearchResults(null);
          setShowSearch(false);
        }
      }, 300);
    },
    [users, domains, groups, logs]
  );

  useEffect(() => {
    function handleClick(e) {
      if (searchRef.current && !searchRef.current.contains(e.target)) setShowSearch(false);
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  const navigateTo = (path) => {
    navigate(path);
    setShowSearch(false);
    setSearchQuery("");
  };

  return (
    <header className="h-14 bg-white border-b border-[#E5E7EB] flex items-center justify-between px-6 sticky top-0 z-40">
      <div className="flex items-center gap-3">
        <div>
          <h1 className="text-[15px] font-semibold text-[#1F2937] leading-tight">{currentPage}</h1>
          <p className="text-[11px] text-gray-400">Admin Console / {currentPage}</p>
        </div>
      </div>

      <div className="relative w-80" ref={searchRef}>
        <HiOutlineSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm" />
        <input
          type="text"
          placeholder="Search users, domains, groups..."
          value={searchQuery}
          onChange={(e) => handleSearch(e.target.value)}
          onFocus={() => searchResults && setShowSearch(true)}
          className="w-full pl-9 pr-4 py-[7px] bg-[#F9FAFB] border border-[#E5E7EB] rounded-lg text-[13px] text-[#374151] placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-[var(--theme-primary)] focus:border-[var(--theme-primary)] focus:bg-white transition-all"
        />
        {showSearch && searchResults && (
          <div className="absolute top-full left-0 right-0 mt-1 bg-white rounded-lg shadow-xl border border-[#E5E7EB] py-1 z-50 max-h-80 overflow-y-auto">
            {searchResults.users.length > 0 && (
              <div>
                <p className="px-3 py-1.5 text-[10px] font-semibold text-gray-400 uppercase tracking-wider">Users</p>
                {searchResults.users.map((u) => (
                  <button key={u.id} onClick={() => navigateTo("/users")} className="flex items-center gap-2.5 w-full px-3 py-2 hover:bg-[#F9FAFB] text-left transition-colors">
                    <div className="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center">
                      <HiOutlineUser className="text-blue-600 text-xs" />
                    </div>
                    <div>
                      <p className="text-[13px] text-[#374151]">{u.name}</p>
                      <p className="text-[11px] text-gray-400">{u.email}</p>
                    </div>
                  </button>
                ))}
              </div>
            )}
            {searchResults.domains.length > 0 && (
              <div className="border-t border-[#F3F4F6]">
                <p className="px-3 py-1.5 text-[10px] font-semibold text-gray-400 uppercase tracking-wider">Domains</p>
                {searchResults.domains.map((d) => (
                  <button key={d.id} onClick={() => navigateTo("/domains")} className="flex items-center gap-2.5 w-full px-3 py-2 hover:bg-[#F9FAFB] text-left transition-colors">
                    <div className="w-6 h-6 bg-purple-100 rounded-full flex items-center justify-center">
                      <HiOutlineGlobe className="text-purple-600 text-xs" />
                    </div>
                    <p className="text-[13px] text-[#374151]">{d.name}</p>
                  </button>
                ))}
              </div>
            )}
            {searchResults.groups.length > 0 && (
              <div className="border-t border-[#F3F4F6]">
                <p className="px-3 py-1.5 text-[10px] font-semibold text-gray-400 uppercase tracking-wider">Groups</p>
                {searchResults.groups.map((g) => (
                  <button key={g.id} onClick={() => navigateTo("/groups")} className="flex items-center gap-2.5 w-full px-3 py-2 hover:bg-[#F9FAFB] text-left transition-colors">
                    <div className="w-6 h-6 bg-green-100 rounded-full flex items-center justify-center">
                      <HiOutlineUserGroup className="text-green-600 text-xs" />
                    </div>
                    <p className="text-[13px] text-[#374151]">{g.name}</p>
                  </button>
                ))}
              </div>
            )}
            {searchResults.logs.length > 0 && (
              <div className="border-t border-[#F3F4F6]">
                <p className="px-3 py-1.5 text-[10px] font-semibold text-gray-400 uppercase tracking-wider">Logs</p>
                {searchResults.logs.map((l) => (
                  <button key={l.id} onClick={() => navigateTo("/logs")} className="flex items-center gap-2.5 w-full px-3 py-2 hover:bg-[#F9FAFB] text-left transition-colors">
                    <div className="w-6 h-6 bg-orange-100 rounded-full flex items-center justify-center">
                      <HiOutlineDocumentText className="text-orange-600 text-xs" />
                    </div>
                    <div>
                      <p className="text-[13px] text-[#374151]">{l.action}</p>
                      <p className="text-[11px] text-gray-400">{l.admin} - {l.datetime}</p>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      <div className="flex items-center gap-1">
        <button className="relative p-2 text-gray-400 hover:text-gray-600 hover:bg-[#F9FAFB] rounded-lg transition-colors">
          <HiOutlineBell className="text-lg" />
          {recentLogCount > 0 && (
            <span className="absolute top-1 right-1 min-w-[16px] h-4 bg-[#E42527] rounded-full flex items-center justify-center text-white text-[9px] font-bold px-0.5">
              {recentLogCount}
            </span>
          )}
        </button>
        <button className="p-2 text-gray-400 hover:text-gray-600 hover:bg-[#F9FAFB] rounded-lg transition-colors">
          <HiOutlineQuestionMarkCircle className="text-lg" />
        </button>
        <div className="w-px h-6 bg-[#E5E7EB] mx-2" />
        <div className="relative">
          <button onClick={() => setShowDropdown(!showDropdown)} className="flex items-center gap-2 py-1 px-2 rounded-lg hover:bg-[#F9FAFB] transition-colors">
            <div className="w-7 h-7 bg-gradient-to-br from-[var(--theme-primary)] to-[var(--theme-lighter)] rounded-full flex items-center justify-center text-white text-[11px] font-semibold">
              AK
            </div>
            <div className="hidden sm:block text-left">
              <p className="text-[12px] font-medium text-[#374151] leading-tight">Admin</p>
              <p className="text-[10px] text-gray-400 leading-tight">Super Admin</p>
            </div>
            <HiOutlineChevronDown className="text-gray-400 text-xs hidden sm:block" />
          </button>
          {showDropdown && (
            <>
              <div className="fixed inset-0 z-40" onClick={() => setShowDropdown(false)} />
              <div className="absolute right-0 top-11 w-52 bg-white rounded-lg shadow-xl border border-[#E5E7EB] py-1 z-50">
                <div className="px-4 py-3 border-b border-[#F3F4F6]">
                  <p className="text-[13px] font-medium text-[#374151]">Admin User</p>
                  <p className="text-[11px] text-gray-400">admin@company.com</p>
                </div>
                <button className="flex items-center gap-2.5 w-full px-4 py-2.5 text-[13px] text-[#374151] hover:bg-[#F9FAFB] transition-colors">
                  <HiOutlineUser className="text-gray-400" /> My Profile
                </button>
                <button onClick={() => { navigateTo("/settings"); setShowDropdown(false); }} className="flex items-center gap-2.5 w-full px-4 py-2.5 text-[13px] text-[#374151] hover:bg-[#F9FAFB] transition-colors">
                  <HiOutlineCog className="text-gray-400" /> Admin Settings
                </button>
                <div className="border-t border-[#F3F4F6] my-1" />
                <button className="flex items-center gap-2.5 w-full px-4 py-2.5 text-[13px] text-red-600 hover:bg-red-50 transition-colors">
                  <HiOutlineLogout className="text-red-400" /> Sign Out
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
