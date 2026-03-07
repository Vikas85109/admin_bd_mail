import UsersTable from "../components/UsersTable";
import useStore from "../store/useStore";

export default function Users() {
  const users = useStore((s) => s.users);
  const activeCount = users.filter((u) => u.status === "active").length;

  return (
    <div>
      <div className="mb-4 flex items-center gap-3">
        <span className="text-[12px] text-gray-400 bg-white px-2.5 py-1 rounded-md border border-[#E5E7EB]">
          {users.length} total
        </span>
        <span className="text-[12px] text-green-600 bg-green-50 px-2.5 py-1 rounded-md border border-green-200">
          {activeCount} active
        </span>
      </div>
      <UsersTable />
    </div>
  );
}
