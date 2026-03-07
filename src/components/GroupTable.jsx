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
      <div className="flex items-center justify-between mb-4">
        <span className="text-[12px] text-gray-400 bg-white px-2.5 py-1 rounded-md border border-[#E5E7EB]">
          {groups.length} groups
        </span>
        <button onClick={() => setShowAdd(!showAdd)} className="flex items-center gap-1.5 px-3.5 py-[7px] bg-[var(--theme-primary)] text-white rounded-md text-[12px] font-medium hover:bg-[var(--theme-hover)] transition-colors">
          <HiOutlinePlus className="text-sm" /> Create Group
        </button>
      </div>

      {showAdd && (
        <div className="bg-white rounded-lg border border-[#E5E7EB] p-3.5 mb-3 flex flex-col sm:flex-row items-start sm:items-center gap-2">
          <input type="text" placeholder="Group name" value={newGroup.name} onChange={(e) => setNewGroup({ ...newGroup, name: e.target.value })} className="flex-1 px-3 py-2 border border-[#E5E7EB] rounded-md text-[13px] focus:outline-none focus:ring-1 focus:ring-[var(--theme-primary)]" />
          <input type="email" placeholder="Group email" value={newGroup.email} onChange={(e) => setNewGroup({ ...newGroup, email: e.target.value })} className="flex-1 px-3 py-2 border border-[#E5E7EB] rounded-md text-[13px] focus:outline-none focus:ring-1 focus:ring-[var(--theme-primary)]" />
          <button onClick={handleAdd} className="px-3.5 py-2 bg-[var(--theme-primary)] text-white rounded-md text-[12px] font-medium hover:bg-[var(--theme-hover)]">Create</button>
          <button onClick={() => setShowAdd(false)} className="px-3.5 py-2 bg-gray-100 text-[#374151] rounded-md text-[12px] hover:bg-gray-200">Cancel</button>
        </div>
      )}

      <div className="bg-white rounded-lg border border-[#E5E7EB] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-[#F9FAFB] border-b border-[#E5E7EB]">
                <th className="py-2.5 px-4 text-left text-[10px] font-semibold text-gray-400 uppercase tracking-wider">Group Name</th>
                <th className="py-2.5 px-4 text-left text-[10px] font-semibold text-gray-400 uppercase tracking-wider">Members</th>
                <th className="py-2.5 px-4 text-left text-[10px] font-semibold text-gray-400 uppercase tracking-wider">Email</th>
                <th className="py-2.5 px-4 text-left text-[10px] font-semibold text-gray-400 uppercase tracking-wider">Created</th>
                <th className="py-2.5 px-4 text-left text-[10px] font-semibold text-gray-400 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody>
              {groups.map((group) => (
                <>
                  <tr key={group.id} className="border-b border-[#F3F4F6] hover:bg-[#F9FAFB] transition-colors">
                    <td className="py-2.5 px-4">
                      <button onClick={() => setExpandedGroup(expandedGroup === group.id ? null : group.id)} className="flex items-center gap-2 text-[12px] font-medium text-[#374151] hover:text-[var(--theme-primary)]">
                        {expandedGroup === group.id ? <HiOutlineChevronUp className="text-xs" /> : <HiOutlineChevronDown className="text-xs" />}
                        {group.name}
                      </button>
                    </td>
                    <td className="py-2.5 px-4">
                      <span className="inline-flex items-center justify-center w-7 h-7 bg-[var(--theme-light)] text-[var(--theme-primary)] rounded-full text-[10px] font-semibold">
                        {group.memberIds.length}
                      </span>
                    </td>
                    <td className="py-2.5 px-4 text-[12px] text-gray-500">{group.email}</td>
                    <td className="py-2.5 px-4 text-[12px] text-gray-500">{group.createdDate}</td>
                    <td className="py-2.5 px-4">
                      <div className="flex items-center gap-1">
                        <button onClick={() => setShowMemberPicker(showMemberPicker === group.id ? null : group.id)} className="p-1 text-[var(--theme-primary)] hover:bg-[var(--theme-light)] rounded transition-colors" title="Add Members">
                          <HiOutlineUserAdd className="text-sm" />
                        </button>
                        <button onClick={() => deleteGroup(group.id)} className="p-1 text-red-500 hover:bg-red-50 rounded transition-colors" title="Delete">
                          <HiOutlineTrash className="text-sm" />
                        </button>
                      </div>
                    </td>
                  </tr>
                  {showMemberPicker === group.id && (
                    <tr key={`picker-${group.id}`} className="border-b border-[#F3F4F6]">
                      <td colSpan={5} className="p-3.5 bg-[#F9FAFB]">
                        <div className="flex items-center justify-between mb-2">
                          <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider">Add members to {group.name}</p>
                          <button onClick={() => setShowMemberPicker(null)} className="p-0.5 hover:bg-gray-200 rounded"><HiOutlineX className="text-gray-400 text-xs" /></button>
                        </div>
                        <div className="flex flex-wrap gap-1.5 max-h-28 overflow-y-auto">
                          {getNonMembers(group).length === 0 ? (
                            <p className="text-[11px] text-gray-400">All active users are already members</p>
                          ) : (
                            getNonMembers(group).map((u) => (
                              <button key={u.id} onClick={() => addMemberToGroup(group.id, u.id)} className="px-2.5 py-1 bg-white border border-[#E5E7EB] rounded-md text-[11px] text-[#374151] hover:bg-[var(--theme-light)] hover:border-[var(--theme-accent)] transition-colors">
                                + {u.name}
                              </button>
                            ))
                          )}
                        </div>
                      </td>
                    </tr>
                  )}
                  {expandedGroup === group.id && (
                    <tr key={`members-${group.id}`} className="border-b border-[#F3F4F6]">
                      <td colSpan={5} className="p-3.5 bg-[#FAFAFA]">
                        <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-2">Members ({group.memberIds.length})</p>
                        {group.memberIds.length === 0 ? (
                          <p className="text-[11px] text-gray-400">No members yet</p>
                        ) : (
                          <div className="flex flex-wrap gap-1.5">
                            {group.memberIds.map((uid) => {
                              const u = getUserById(uid);
                              if (!u) return null;
                              return (
                                <div key={uid} className="flex items-center gap-1.5 px-2.5 py-1 bg-white border border-[#E5E7EB] rounded-md">
                                  <span className="text-[11px] text-[#374151]">{u.name}</span>
                                  <button onClick={() => removeMemberFromGroup(group.id, uid)} className="text-red-400 hover:text-red-600">
                                    <HiOutlineUserRemove className="text-xs" />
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
