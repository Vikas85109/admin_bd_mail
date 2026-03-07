import { useState } from "react";
import { groups } from "../mock/groups";
import {
  HiOutlinePlus,
  HiOutlineTrash,
  HiOutlinePencil,
  HiOutlineUserAdd,
} from "react-icons/hi";

export default function GroupTable() {
  const [groupList, setGroupList] = useState(groups);
  const [showAdd, setShowAdd] = useState(false);
  const [newGroup, setNewGroup] = useState({ name: "", email: "" });

  const handleAdd = () => {
    if (!newGroup.name.trim()) return;
    setGroupList([
      ...groupList,
      {
        id: Date.now(),
        name: newGroup.name.trim(),
        membersCount: 0,
        email: newGroup.email.trim() || `${newGroup.name.trim().toLowerCase().replace(/\s+/g, "")}@company.com`,
        createdDate: new Date().toISOString().split("T")[0],
      },
    ]);
    setNewGroup({ name: "", email: "" });
    setShowAdd(false);
  };

  const handleDelete = (id) => {
    setGroupList(groupList.filter((g) => g.id !== id));
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-lg font-semibold text-[#374151]">Groups</h2>
          <p className="text-sm text-gray-500">{groupList.length} groups</p>
        </div>
        <button
          onClick={() => setShowAdd(!showAdd)}
          className="flex items-center gap-1.5 px-4 py-2 bg-[#2563EB] text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors"
        >
          <HiOutlinePlus /> Create Group
        </button>
      </div>

      {showAdd && (
        <div className="bg-white rounded-xl border border-[#E5E7EB] p-4 mb-4 flex flex-col sm:flex-row items-start sm:items-center gap-3">
          <input
            type="text"
            placeholder="Group name"
            value={newGroup.name}
            onChange={(e) => setNewGroup({ ...newGroup, name: e.target.value })}
            className="flex-1 px-3 py-2 border border-[#E5E7EB] rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <input
            type="email"
            placeholder="Group email"
            value={newGroup.email}
            onChange={(e) => setNewGroup({ ...newGroup, email: e.target.value })}
            className="flex-1 px-3 py-2 border border-[#E5E7EB] rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <button onClick={handleAdd} className="px-4 py-2 bg-[#2563EB] text-white rounded-lg text-sm font-medium hover:bg-blue-700">
            Create
          </button>
          <button onClick={() => setShowAdd(false)} className="px-4 py-2 bg-gray-100 text-[#374151] rounded-lg text-sm hover:bg-gray-200">
            Cancel
          </button>
        </div>
      )}

      <div className="bg-white rounded-xl border border-[#E5E7EB] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-gray-50 border-b border-[#E5E7EB]">
                <th className="py-3 px-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Group Name</th>
                <th className="py-3 px-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Members</th>
                <th className="py-3 px-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Email Address</th>
                <th className="py-3 px-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Created Date</th>
                <th className="py-3 px-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody>
              {groupList.map((group) => (
                <tr key={group.id} className="border-b border-[#E5E7EB] hover:bg-blue-50/50 transition-colors">
                  <td className="py-3 px-4">
                    <span className="text-sm font-medium text-[#374151]">{group.name}</span>
                  </td>
                  <td className="py-3 px-4">
                    <span className="inline-flex items-center justify-center w-8 h-8 bg-blue-100 text-blue-700 rounded-full text-xs font-semibold">
                      {group.membersCount}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-sm text-gray-500">{group.email}</td>
                  <td className="py-3 px-4 text-sm text-gray-500">{group.createdDate}</td>
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-2">
                      <button className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors" title="Add Members">
                        <HiOutlineUserAdd className="text-lg" />
                      </button>
                      <button className="p-1.5 text-gray-500 hover:bg-gray-100 rounded-lg transition-colors" title="Edit">
                        <HiOutlinePencil className="text-lg" />
                      </button>
                      <button onClick={() => handleDelete(group.id)} className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg transition-colors" title="Delete">
                        <HiOutlineTrash className="text-lg" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
