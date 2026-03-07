import { useState } from "react";
import useStore from "../store/useStore";
import {
  HiOutlinePlus,
  HiOutlineTrash,
  HiOutlineUserAdd,
  HiOutlineUserRemove,
  HiOutlineX,
  HiOutlineChevronDown,
  HiOutlineChevronUp,
} from "react-icons/hi";

export default function GroupTable() {
  const groups = useStore((s) => s.groups);
  const users = useStore((s) => s.users);
  const addGroup = useStore((s) => s.addGroup);
  const deleteGroup = useStore((s) => s.deleteGroup);
  const addMemberToGroup = useStore((s) => s.addMemberToGroup);
  const removeMemberFromGroup = useStore((s) => s.removeMemberFromGroup);

  const [showAdd, setShowAdd] = useState(false);
  const [newGroup, setNewGroup] = useState({ name: "", email: "" });
  const [expandedGroup, setExpandedGroup] = useState(null);
  const [showMemberPicker, setShowMemberPicker] = useState(null);

  const handleAdd = () => {
    if (!newGroup.name.trim()) return;
    addGroup(newGroup.name.trim(), newGroup.email.trim());
    setNewGroup({ name: "", email: "" });
    setShowAdd(false);
  };

  const getUserById = (id) => users.find((u) => u.id === id);

  const getNonMembers = (group) => {
    const memberSet = new Set(group.memberIds);
    return users.filter((u) => !memberSet.has(u.id) && u.status === "active");
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-lg font-semibold text-[#374151]">Groups</h2>
          <p className="text-sm text-gray-500">{groups.length} groups</p>
        </div>
        <button onClick={() => setShowAdd(!showAdd)} className="flex items-center gap-1.5 px-4 py-2 bg-[#2563EB] text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors">
          <HiOutlinePlus /> Create Group
        </button>
      </div>

      {showAdd && (
        <div className="bg-white rounded-xl border border-[#E5E7EB] p-4 mb-4 flex flex-col sm:flex-row items-start sm:items-center gap-3">
          <input type="text" placeholder="Group name" value={newGroup.name} onChange={(e) => setNewGroup({ ...newGroup, name: e.target.value })} className="flex-1 px-3 py-2 border border-[#E5E7EB] rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
          <input type="email" placeholder="Group email" value={newGroup.email} onChange={(e) => setNewGroup({ ...newGroup, email: e.target.value })} className="flex-1 px-3 py-2 border border-[#E5E7EB] rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
          <button onClick={handleAdd} className="px-4 py-2 bg-[#2563EB] text-white rounded-lg text-sm font-medium hover:bg-blue-700">Create</button>
          <button onClick={() => setShowAdd(false)} className="px-4 py-2 bg-gray-100 text-[#374151] rounded-lg text-sm hover:bg-gray-200">Cancel</button>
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
              {groups.map((group) => (
                <>
                  <tr key={group.id} className="border-b border-[#E5E7EB] hover:bg-blue-50/50 transition-colors">
                    <td className="py-3 px-4">
                      <button onClick={() => setExpandedGroup(expandedGroup === group.id ? null : group.id)} className="flex items-center gap-2 text-sm font-medium text-[#374151] hover:text-blue-600">
                        {expandedGroup === group.id ? <HiOutlineChevronUp className="text-xs" /> : <HiOutlineChevronDown className="text-xs" />}
                        {group.name}
                      </button>
                    </td>
                    <td className="py-3 px-4">
                      <span className="inline-flex items-center justify-center w-8 h-8 bg-blue-100 text-blue-700 rounded-full text-xs font-semibold">
                        {group.memberIds.length}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-sm text-gray-500">{group.email}</td>
                    <td className="py-3 px-4 text-sm text-gray-500">{group.createdDate}</td>
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2">
                        <button onClick={() => setShowMemberPicker(showMemberPicker === group.id ? null : group.id)} className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors" title="Add Members">
                          <HiOutlineUserAdd className="text-lg" />
                        </button>
                        <button onClick={() => deleteGroup(group.id)} className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg transition-colors" title="Delete">
                          <HiOutlineTrash className="text-lg" />
                        </button>
                      </div>
                    </td>
                  </tr>
                  {/* Member picker row */}
                  {showMemberPicker === group.id && (
                    <tr key={`picker-${group.id}`} className="border-b border-[#E5E7EB]">
                      <td colSpan={5} className="p-4 bg-blue-50/30">
                        <div className="flex items-center justify-between mb-2">
                          <p className="text-xs font-semibold text-gray-500 uppercase">Add members to {group.name}</p>
                          <button onClick={() => setShowMemberPicker(null)} className="p-1 hover:bg-gray-200 rounded"><HiOutlineX className="text-gray-400" /></button>
                        </div>
                        <div className="flex flex-wrap gap-2 max-h-32 overflow-y-auto">
                          {getNonMembers(group).length === 0 ? (
                            <p className="text-xs text-gray-400">All active users are already members</p>
                          ) : (
                            getNonMembers(group).map((u) => (
                              <button key={u.id} onClick={() => addMemberToGroup(group.id, u.id)} className="px-3 py-1.5 bg-white border border-[#E5E7EB] rounded-lg text-xs text-[#374151] hover:bg-blue-50 hover:border-blue-300 transition-colors">
                                + {u.name}
                              </button>
                            ))
                          )}
                        </div>
                      </td>
                    </tr>
                  )}
                  {/* Expanded members row */}
                  {expandedGroup === group.id && (
                    <tr key={`members-${group.id}`} className="border-b border-[#E5E7EB]">
                      <td colSpan={5} className="p-4 bg-gray-50/50">
                        <p className="text-xs font-semibold text-gray-500 uppercase mb-2">Members ({group.memberIds.length})</p>
                        {group.memberIds.length === 0 ? (
                          <p className="text-xs text-gray-400">No members yet. Click "Add Members" to add users.</p>
                        ) : (
                          <div className="flex flex-wrap gap-2">
                            {group.memberIds.map((uid) => {
                              const u = getUserById(uid);
                              if (!u) return null;
                              return (
                                <div key={uid} className="flex items-center gap-2 px-3 py-1.5 bg-white border border-[#E5E7EB] rounded-lg">
                                  <span className="text-xs text-[#374151]">{u.name}</span>
                                  <button onClick={() => removeMemberFromGroup(group.id, uid)} className="text-red-400 hover:text-red-600">
                                    <HiOutlineUserRemove className="text-sm" />
                                  </button>
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </td>
                    </tr>
                  )}
                </>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
