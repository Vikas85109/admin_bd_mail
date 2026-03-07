import { useState } from "react";
import useStore from "../store/useStore";
import { HiOutlineSearch } from "react-icons/hi";

const moduleColors = {
  Users: "bg-blue-100 text-blue-700",
  Domains: "bg-purple-100 text-purple-700",
  Groups: "bg-green-100 text-green-700",
  Security: "bg-red-100 text-red-700",
  Settings: "bg-orange-100 text-orange-700",
  Migration: "bg-cyan-100 text-cyan-700",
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
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-lg font-semibold text-[#374151]">Admin Activity Logs</h2>
          <p className="text-sm text-gray-500">{logs.length} log entries</p>
        </div>
        <div className="flex items-center gap-2">
          <select
            value={moduleFilter}
            onChange={(e) => setModuleFilter(e.target.value)}
            className="px-3 py-2 border border-[#E5E7EB] rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">All Modules</option>
            {allModules.map((m) => (
              <option key={m} value={m}>{m}</option>
            ))}
          </select>
          <div className="relative">
            <HiOutlineSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search logs..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9 pr-4 py-2 border border-[#E5E7EB] rounded-lg text-sm w-64 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-[#E5E7EB] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-gray-50 border-b border-[#E5E7EB]">
                <th className="py-3 px-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Admin Name</th>
                <th className="py-3 px-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Action</th>
                <th className="py-3 px-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Module</th>
                <th className="py-3 px-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">IP Address</th>
                <th className="py-3 px-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Date & Time</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr><td colSpan={5} className="py-8 text-center text-sm text-gray-400">No logs found</td></tr>
              ) : (
                filtered.map((log) => (
                  <tr key={log.id} className="border-b border-[#E5E7EB] hover:bg-blue-50/50 transition-colors">
                    <td className="py-3 px-4"><span className="text-sm font-medium text-[#374151]">{log.admin}</span></td>
                    <td className="py-3 px-4 text-sm text-gray-600">{log.action}</td>
                    <td className="py-3 px-4">
                      <span className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-medium ${moduleColors[log.module] || "bg-gray-100 text-gray-600"}`}>
                        {log.module}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-sm text-gray-500 font-mono">{log.ip}</td>
                    <td className="py-3 px-4 text-sm text-gray-500">{log.datetime}</td>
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
