import { useState } from "react";
import useStore from "../store/useStore";
import { HiOutlineSearch } from "react-icons/hi";

const moduleColors = {
  Users: "bg-blue-50 text-blue-600 border border-blue-200",
  Domains: "bg-purple-50 text-purple-600 border border-purple-200",
  Groups: "bg-green-50 text-green-600 border border-green-200",
  Security: "bg-red-50 text-red-600 border border-red-200",
  Settings: "bg-amber-50 text-amber-600 border border-amber-200",
  Migration: "bg-cyan-50 text-cyan-600 border border-cyan-200",
};

export default function LogsTable() {
  const logs = useStore((s) => s.logs);
  const [search, setSearch] = useState("");
  const [moduleFilter, setModuleFilter] = useState("");

  const allModules = [...new Set(logs.map((l) => l.module))];

  const filtered = logs.filter((log) => {
    const matchesSearch =
      !search ||
      log.admin.toLowerCase().includes(search.toLowerCase()) ||
      log.action.toLowerCase().includes(search.toLowerCase()) ||
      log.module.toLowerCase().includes(search.toLowerCase());
    const matchesModule = !moduleFilter || log.module === moduleFilter;
    return matchesSearch && matchesModule;
  });

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <span className="text-[12px] text-gray-400 bg-white px-2.5 py-1 rounded-md border border-[#E5E7EB]">
          {logs.length} log entries
        </span>
        <div className="flex items-center gap-2">
          <select
            value={moduleFilter}
            onChange={(e) => setModuleFilter(e.target.value)}
            className="px-2.5 py-[7px] border border-[#E5E7EB] rounded-md text-[12px] focus:outline-none focus:ring-1 focus:ring-[var(--theme-primary)]"
          >
            <option value="">All Modules</option>
            {allModules.map((m) => (
              <option key={m} value={m}>{m}</option>
            ))}
          </select>
          <div className="relative">
            <HiOutlineSearch className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400 text-sm" />
            <input
              type="text"
              placeholder="Search logs..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-8 pr-3 py-[7px] border border-[#E5E7EB] rounded-md text-[12px] w-56 focus:outline-none focus:ring-1 focus:ring-[var(--theme-primary)]"
            />
          </div>
        </div>
      </div>

      <div className="bg-white rounded-lg border border-[#E5E7EB] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-[#F9FAFB] border-b border-[#E5E7EB]">
                <th className="py-2.5 px-4 text-left text-[10px] font-semibold text-gray-400 uppercase tracking-wider">Admin</th>
                <th className="py-2.5 px-4 text-left text-[10px] font-semibold text-gray-400 uppercase tracking-wider">Action</th>
                <th className="py-2.5 px-4 text-left text-[10px] font-semibold text-gray-400 uppercase tracking-wider">Module</th>
                <th className="py-2.5 px-4 text-left text-[10px] font-semibold text-gray-400 uppercase tracking-wider">IP Address</th>
                <th className="py-2.5 px-4 text-left text-[10px] font-semibold text-gray-400 uppercase tracking-wider">Date & Time</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr><td colSpan={5} className="py-8 text-center text-[12px] text-gray-400">No logs found</td></tr>
              ) : (
                filtered.map((log) => (
                  <tr key={log.id} className="border-b border-[#F3F4F6] hover:bg-[#F9FAFB] transition-colors">
                    <td className="py-2.5 px-4"><span className="text-[12px] font-medium text-[#374151]">{log.admin}</span></td>
                    <td className="py-2.5 px-4 text-[12px] text-gray-500">{log.action}</td>
                    <td className="py-2.5 px-4">
                      <span className={`inline-flex px-2 py-0.5 rounded-md text-[10px] font-medium ${moduleColors[log.module] || "bg-gray-50 text-gray-500 border border-gray-200"}`}>
                        {log.module}
                      </span>
                    </td>
                    <td className="py-2.5 px-4 text-[12px] text-gray-500 font-mono">{log.ip}</td>
                    <td className="py-2.5 px-4 text-[12px] text-gray-500">{log.datetime}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
