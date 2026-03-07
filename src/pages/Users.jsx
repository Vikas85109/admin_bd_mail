import UsersTable from "../components/UsersTable";
import { users } from "../mock/users";

export default function Users() {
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
