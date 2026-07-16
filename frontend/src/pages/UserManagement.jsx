import { useEffect, useState } from "react";
import API from "../services/api";
import { toast } from "react-toastify";

function UserManagement() {
  const [users, setUsers] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterRole, setFilterRole] = useState("all");
  
  // State variables for confirmation popups
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [confirmRoleChange, setConfirmRoleChange] = useState({ id: null, newRole: null });

  const fetchUsers = async () => { 
    try { 
      const res = await API.get("/users"); 
      setUsers(res.data); 
    } catch (e) { 
      console.log(e); 
    } 
  };

  useEffect(() => { fetchUsers(); }, []);

  const changeRole = async (id, role) => { 
    try { 
      await API.put(`/users/${id}/role`, { role }); 
      toast.success(`User role updated to ${role} successfully`);
      setConfirmRoleChange({ id: null, newRole: null });
      fetchUsers(); 
    } catch (e) { 
      toast.error(e.response?.data?.message || "Failed to update user access level");
    } 
  };

  const deleteUser = async (id) => { 
    try { 
      await API.delete(`/users/${id}`); 
      toast.success("User clearance credentials deleted successfully");
      setConfirmDeleteId(null);
      fetchUsers(); 
    } catch (e) { 
      toast.error(e.response?.data?.message || "Operation failed");
    } 
  };

  const filteredUsers = users.filter((user) => {
    const s = searchTerm.toLowerCase();
    const matchSearch = user.name?.toLowerCase().includes(s) || user.email?.toLowerCase().includes(s);
    return matchSearch && (filterRole === "all" || user.role === filterRole);
  });

  const totalAdmins = users.filter((u) => u.role === "admin").length;
  const totalAuthorities = users.filter((u) => u.role === "authority").length;
  const totalPublic = users.filter((u) => u.role === "public").length;

  return (
    <div className="min-h-screen w-full bg-slate-950 text-white p-4 md:p-10 pt-20 md:pt-24 font-sans tracking-tight overflow-x-hidden relative">
      
      {/* DELETE CONFIRMATION MODAL */}
      {confirmDeleteId && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-[9999] flex items-center justify-center p-4 animate-fade-in">
          <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl max-w-sm w-full shadow-2xl text-center">
            <div className="w-12 h-12 rounded-full bg-red-500/10 text-red-400 flex items-center justify-center mx-auto mb-4 text-xl">⚠️</div>
            <h3 className="text-lg font-bold text-slate-100 mb-2">Confirm Destruction</h3>
            <p className="text-xs text-slate-400 leading-relaxed mb-6">Are you sure you want to terminate this user node? This database state mutation cannot be reversed.</p>
            <div className="flex gap-3 justify-center">
              <button onClick={() => setConfirmDeleteId(null)} className="flex-1 bg-slate-800 hover:bg-slate-700 px-4 py-2.5 rounded-xl text-xs font-semibold transition">Cancel</button>
              <button onClick={() => deleteUser(confirmDeleteId)} className="flex-1 bg-red-600 hover:bg-red-500 px-4 py-2.5 rounded-xl text-xs font-semibold transition text-white">Delete</button>
            </div>
          </div>
        </div>
      )}

      {/* ROLE CHANGE CONFIRMATION MODAL */}
      {confirmRoleChange.id && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-[9999] flex items-center justify-center p-4 animate-fade-in">
          <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl max-w-sm w-full shadow-2xl text-center">
            <div className="w-12 h-12 rounded-full bg-cyan-500/10 text-cyan-400 flex items-center justify-center mx-auto mb-4 text-xl">🛡️</div>
            <h3 className="text-lg font-bold text-slate-100 mb-2">Confirm Access Level</h3>
            <p className="text-xs text-slate-400 leading-relaxed mb-6">
              Are you sure you want to change this user's clearance level to <strong className="text-cyan-400 uppercase">{confirmRoleChange.newRole}</strong>?
            </p>
            <div className="flex gap-3 justify-center">
              <button onClick={() => setConfirmRoleChange({ id: null, newRole: null })} className="flex-1 bg-slate-800 hover:bg-slate-700 px-4 py-2.5 rounded-xl text-xs font-semibold transition">Cancel</button>
              <button onClick={() => changeRole(confirmRoleChange.id, confirmRoleChange.newRole)} className="flex-1 bg-cyan-600 hover:bg-cyan-500 px-4 py-2.5 rounded-xl text-xs font-semibold transition text-white">Confirm</button>
            </div>
          </div>
        </div>
      )}

      <div className="mb-6 border-b border-slate-900 pb-4 md:pb-6">
        <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight text-slate-100">Network Access Control</h1>
        <p className="text-xs md:text-sm text-slate-400 mt-1">Manage user permissions, monitor accounts, and control system authority.</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4 mb-6 md:mb-8 w-full">
        <div className="bg-slate-900/90 rounded-2xl border border-slate-800/80 p-4 md:p-5 shadow-xl"><p className="text-purple-400 text-[9px] md:text-[11px] font-bold tracking-wider uppercase mb-1">👑 Admins</p><p className="text-2xl md:text-3xl font-extrabold text-slate-100">{totalAdmins}</p></div>
        <div className="bg-slate-900/90 rounded-2xl border border-slate-800/80 p-4 md:p-5 shadow-xl"><p className="text-cyan-400 text-[9px] md:text-[11px] font-bold tracking-wider uppercase mb-1">🚓 Authority</p><p className="text-2xl md:text-3xl font-extrabold text-slate-100">{totalAuthorities}</p></div>
        <div className="bg-slate-900/90 rounded-2xl border border-slate-800/80 p-4 md:p-5 shadow-xl"><p className="text-slate-400 text-[9px] md:text-[11px] font-bold tracking-wider uppercase mb-1">👤 Public</p><p className="text-2xl md:text-3xl font-extrabold text-slate-100">{totalPublic}</p></div>
        <div className="bg-cyan-950/30 rounded-2xl border border-cyan-900/50 p-4 md:p-5 shadow-xl relative overflow-hidden"><div className="absolute top-0 right-0 w-16 h-16 bg-cyan-500/10 rounded-full blur-2xl"></div><p className="text-cyan-300 text-[9px] md:text-[11px] font-bold tracking-wider uppercase mb-1">Total</p><p className="text-2xl md:text-3xl font-extrabold text-cyan-50">{users.length}</p></div>
      </div>

      <div className="bg-slate-900 border border-slate-800 p-4 rounded-2xl flex flex-col sm:flex-row gap-4 mb-6 shadow-lg w-full">
        <div className="relative flex-1 w-full">
          <input type="text" placeholder="Search targets..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-10 pr-4 py-2.5 text-sm outline-none text-slate-200" />
          <span className="absolute left-3.5 top-3 text-slate-500 text-xs">🔍</span>
        </div>
        <select value={filterRole} onChange={(e) => setFilterRole(e.target.value)} className="w-full sm:w-48 bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-xs text-slate-300 outline-none">
          <option value="all">🌐 All Users</option><option value="admin">👑 Admins</option><option value="authority">🚓 Authorities</option><option value="public">👤 Public</option>
        </select>
      </div>

      <div className="bg-slate-900 rounded-2xl border border-slate-800 shadow-2xl w-full overflow-x-auto max-w-[100vw]">
        <table className="w-full text-left text-xs md:text-sm whitespace-nowrap">
          <thead className="bg-slate-950/50">
            <tr>
              <th className="py-3 px-4 md:py-4 md:px-6 text-[9px] md:text-[10px] uppercase tracking-widest text-slate-500 font-bold border-b border-slate-800/80">User</th>
              <th className="py-3 px-4 md:py-4 md:px-6 text-[9px] md:text-[10px] uppercase tracking-widest text-slate-500 font-bold border-b border-slate-800/80">Email</th>
              <th className="py-3 px-4 md:py-4 md:px-6 text-[9px] md:text-[10px] uppercase tracking-widest text-slate-500 font-bold border-b border-slate-800/80">Role</th>
              <th className="py-3 px-4 md:py-4 md:px-6 text-[9px] md:text-[10px] uppercase tracking-widest text-slate-500 font-bold border-b border-slate-800/80 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/60">
            {filteredUsers.length > 0 ? (
              filteredUsers.map((user) => (
                <tr key={user._id} className="hover:bg-slate-800/30">
                  <td className="py-3 px-4 md:py-4 md:px-6 font-semibold text-slate-200">{user.name}</td>
                  <td className="py-3 px-4 md:py-4 md:px-6 text-slate-400 font-mono text-[10px] md:text-xs">{user.email}</td>
                  <td className="py-3 px-4 md:py-4 md:px-6">
                    <span className={`px-2 md:px-3 py-1 rounded-md text-[8px] md:text-[10px] uppercase tracking-wider font-bold inline-block border ${user.role === "admin" ? "bg-purple-950/30 text-purple-400 border-purple-900/50" : user.role === "authority" ? "bg-cyan-950/30 text-cyan-400 border-cyan-900/50" : "bg-slate-800/50 text-slate-400 border-slate-700/50"}`}>{user.role}</span>
                  </td>
                  <td className="py-3 px-4 md:py-4 md:px-6">
                    <div className="flex gap-2 justify-end">
                      {user.role === "public" && (<button onClick={() => setConfirmRoleChange({ id: user._id, newRole: "authority" })} className="bg-cyan-600/20 text-cyan-400 border-cyan-500/30 px-2 md:px-3 py-1 md:py-1.5 rounded-lg text-[10px] md:text-xs font-semibold hover:bg-cyan-600/30 transition">Promote</button>)}
                      {user.role === "authority" && (<button onClick={() => setConfirmRoleChange({ id: user._id, newRole: "public" })} className="bg-orange-500/10 text-orange-400 border-orange-500/30 px-2 md:px-3 py-1 md:py-1.5 rounded-lg text-[10px] md:text-xs font-semibold hover:bg-orange-500/20 transition">Demote</button>)}
                      <button onClick={() => setConfirmDeleteId(user._id)} className="bg-red-500/10 text-red-400 border-red-500/30 px-2 md:px-3 py-1 md:py-1.5 rounded-lg text-[10px] md:text-xs font-semibold ml-2 hover:bg-red-500/20 transition">Delete</button>
                    </div>
                  </td>
                </tr>
              ))
            ) : (<tr><td colSpan="4" className="py-8 text-center text-sm text-slate-500 italic">No users found.</td></tr>)}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default UserManagement;