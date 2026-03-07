import UsersTable from "../components/UsersTable";
import useStore from "../store/useStore";

export default function Users() {
  const users = useStore((s) => s.users);
  const activeCount = users.filter((u) => u.status === "active").length;

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-[#374151]">Zoho Mail Users</h1>
        <p className="text-sm text-gray-500 mt-1">
          {users.length} total users &middot; {activeCount} active
        </p>
      </div>
      <UsersTable />
    </div>
  );
}
