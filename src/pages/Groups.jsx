import GroupTable from "../components/GroupTable";

export default function Groups() {
  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-[#374151]">Group Management</h1>
        <p className="text-sm text-gray-500 mt-1">Create and manage email distribution groups</p>
      </div>
      <GroupTable />
    </div>
  );
}
