import DomainTable from "../components/DomainTable";

export default function Domains() {
  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-[#374151]">Domain Management</h1>
        <p className="text-sm text-gray-500 mt-1">Manage your organization's email domains</p>
      </div>
      <DomainTable />
    </div>
  );
}
