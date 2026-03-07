import { useState, useRef, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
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
  const searchRef = useRef(null);
  const debounceRef = useRef(null);

  const recentLogCount = Math.min(logs.filter((l) => l.datetime.startsWith("Today")).length, 9);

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
    <header className="h-16 bg-white border-b border-[#E5E7EB] flex items-center justify-between px-6 sticky top-0 z-40">
      <div className="relative w-96" ref={searchRef}>
        <HiOutlineSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
        <input
          type="text"
          placeholder="Search users, domains, groups..."
          value={searchQuery}
          onChange={(e) => handleSearch(e.target.value)}
          onFocus={() => searchResults && setShowSearch(true)}
          className="w-full pl-10 pr-4 py-2 bg-gray-50 border border-[#E5E7EB] rounded-lg text-sm text-[#374151] placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        />
        {showSearch && searchResults && (
          <div className="absolute top-full left-0 right-0 mt-1 bg-white rounded-lg shadow-lg border border-[#E5E7EB] py-2 z-50 max-h-80 overflow-y-auto">
            {searchResults.users.length > 0 && (
              <div>
                <p className="px-4 py-1 text-xs font-semibold text-gray-400 uppercase">Users</p>
                {searchResults.users.map((u) => (
                  <button key={u.id} onClick={() => navigateTo("/users")} className="flex items-center gap-3 w-full px-4 py-2 hover:bg-gray-50 text-left">
                    <HiOutlineUser className="text-gray-400" />
                    <div>
                      <p className="text-sm text-[#374151]">{u.name}</p>
                      <p className="text-xs text-gray-400">{u.email}</p>
                    </div>
                  </button>
                ))}
              </div>
            )}
            {searchResults.domains.length > 0 && (
              <div>
                <p className="px-4 py-1 text-xs font-semibold text-gray-400 uppercase mt-1">Domains</p>
                {searchResults.domains.map((d) => (
                  <button key={d.id} onClick={() => navigateTo("/domains")} className="flex items-center gap-3 w-full px-4 py-2 hover:bg-gray-50 text-left">
                    <HiOutlineGlobe className="text-gray-400" />
                    <p className="text-sm text-[#374151]">{d.name}</p>
                  </button>
                ))}
              </div>
            )}
            {searchResults.groups.length > 0 && (
              <div>
                <p className="px-4 py-1 text-xs font-semibold text-gray-400 uppercase mt-1">Groups</p>
                {searchResults.groups.map((g) => (
                  <button key={g.id} onClick={() => navigateTo("/groups")} className="flex items-center gap-3 w-full px-4 py-2 hover:bg-gray-50 text-left">
                    <HiOutlineUserGroup className="text-gray-400" />
                    <p className="text-sm text-[#374151]">{g.name}</p>
                  </button>
                ))}
              </div>
            )}
            {searchResults.logs.length > 0 && (
              <div>
                <p className="px-4 py-1 text-xs font-semibold text-gray-400 uppercase mt-1">Logs</p>
                {searchResults.logs.map((l) => (
                  <button key={l.id} onClick={() => navigateTo("/logs")} className="flex items-center gap-3 w-full px-4 py-2 hover:bg-gray-50 text-left">
                    <HiOutlineDocumentText className="text-gray-400" />
                    <div>
                      <p className="text-sm text-[#374151]">{l.action}</p>
                      <p className="text-xs text-gray-400">{l.admin} - {l.datetime}</p>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      <div className="flex items-center gap-4">
        <button className="relative p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors">
          <HiOutlineBell className="text-xl" />
          {recentLogCount > 0 && (
            <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] bg-red-500 rounded-full flex items-center justify-center text-white text-[10px] font-bold px-1">
              {recentLogCount}
            </span>
          )}
        </button>
        <button className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors">
          <HiOutlineQuestionMarkCircle className="text-xl" />
        </button>
        <div className="relative">
          <button onClick={() => setShowDropdown(!showDropdown)} className="flex items-center gap-2 p-1.5 rounded-lg hover:bg-gray-100 transition-colors">
            <div className="w-8 h-8 bg-[#2563EB] rounded-full flex items-center justify-center text-white text-sm font-semibold">AK</div>
            <span className="text-sm font-medium text-[#374151] hidden sm:block">Admin</span>
            <HiOutlineChevronDown className="text-gray-400 text-sm" />
          </button>
          {showDropdown && (
            <>
              <div className="fixed inset-0 z-40" onClick={() => setShowDropdown(false)} />
              <div className="absolute right-0 top-12 w-48 bg-white rounded-lg shadow-lg border border-[#E5E7EB] py-1 z-50">
                <button className="flex items-center gap-2 w-full px-4 py-2.5 text-sm text-[#374151] hover:bg-gray-50 transition-colors">
                  <HiOutlineUser className="text-gray-400" /> Profile
                </button>
                <button onClick={() => { navigateTo("/settings"); setShowDropdown(false); }} className="flex items-center gap-2 w-full px-4 py-2.5 text-sm text-[#374151] hover:bg-gray-50 transition-colors">
                  <HiOutlineCog className="text-gray-400" /> Admin Settings
                </button>
                <div className="border-t border-[#E5E7EB] my-1" />
                <button className="flex items-center gap-2 w-full px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 transition-colors">
                  <HiOutlineLogout className="text-red-400" /> Logout
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
