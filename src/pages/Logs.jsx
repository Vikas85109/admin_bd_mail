import LogsTable from "../components/LogsTable";

export default function Logs() {
  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-[#374151]">Activity Logs</h1>
        <p className="text-sm text-gray-500 mt-1">Track all admin actions and changes</p>
      </div>
      <LogsTable />
    </div>
  );
}
