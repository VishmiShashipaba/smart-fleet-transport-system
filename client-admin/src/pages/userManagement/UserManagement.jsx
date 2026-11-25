import { useMemo, useState, useEffect } from "react";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const emptyForm = { name: "", email: "", role: "Staff", store: "", status: "Active" };
const inputStyle = "w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-100";

function StatCard({ title, value, note, color }) {
  return (
    <div className="p-5 bg-white border shadow-sm rounded-xl border-slate-200">
      <p className="text-sm font-medium text-slate-500">{title}</p>
      <div className="flex items-end justify-between mt-3">
        <h2 className="text-3xl font-bold text-slate-800">{value}</h2>
        <span className={`rounded-lg px-2.5 py-1 text-xs font-semibold ${color}`}>{note}</span>
      </div>
    </div>
  );
}

export default function UserManagement() {
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");
  const [showForm, setShowForm] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [formData, setFormData] = useState(emptyForm);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState("");

  // ✅ MongoDB eken load karanawa!
  const loadUsers = async () => {
    try {
      const res = await fetch(`${API}/users`);
      const j = await res.json();
      const data = j.data || j || [];
      setUsers(data.map(x => ({
        id: x._id || x.id,
        _id: x._id || x.id,
        name: x.name || "",
        email: x.email || "",
        role: x.role || "Staff",
        store: x.store || x.storeName || "",
        status: x.status || "Active",
      })));
    } catch { setNotice("Failed to load - Backend running da?"); }
    finally { setLoading(false); }
  };

  useEffect(() => { loadUsers(); }, []);

  const filteredUsers = useMemo(() => {
    return users.filter((user) => {
      const matchesSearch = `${user.name} ${user.email} ${user.id} ${user.store}`.toLowerCase().includes(search.toLowerCase());
      const matchesRole = roleFilter === "All" || user.role === roleFilter;
      const matchesStatus = statusFilter === "All" || user.status === statusFilter;
      return matchesSearch && matchesRole && matchesStatus;
    });
  }, [users, search, roleFilter, statusFilter]);

  const activeCount = users.filter((user) => user.status === "Active").length;
  const inactiveCount = users.filter((user) => user.status === "Inactive").length;

  const openAddForm = () => { setEditingUser(null); setFormData(emptyForm); setShowForm(true); };
  const openEditForm = (user) => {
    setEditingUser(user);
    setFormData({ name: user.name, email: user.email, role: user.role, store: user.store, status: user.status });
    setShowForm(true);
  };

  // ✅ MongoDB ekata SAVE karanawa!
  const handleSubmit = async (e) => {
    e.preventDefault();
    const payload = { name: formData.name, email: formData.email, role: formData.role, store: formData.store, storeName: formData.store, status: formData.status };
    try {
      let res;
      if (editingUser) {
        res = await fetch(`${API}/users/${editingUser._id || editingUser.id}`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
      } else {
        res = await fetch(`${API}/users`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
      }
      const j = await res.json();
      if (!res.ok || !j.success) throw new Error(j.message || "Save failed");
      await loadUsers();
      setNotice("✅ Saved to MongoDB!");
      setShowForm(false); setEditingUser(null); setFormData(emptyForm);
    } catch (err) { setNotice("❌ " + err.message); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this user?")) return;
    try { await fetch(`${API}/users/${id}`, { method: "DELETE" }); await loadUsers(); }
    catch { setNotice("Delete failed"); }
  };

  if (loading) return <div className="p-8 text-sm text-center text-slate-500">Loading users from MongoDB...</div>;

  return (
    <div className="min-w-0">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div>
          <p className="text-xs font-semibold tracking-wider uppercase text-slate-500">Admin / User Management</p>
          <h1 className="mt-2 text-3xl font-bold text-slate-800">User Management</h1>
          <p className="mt-1 text-sm text-slate-500">Manage system users, roles and access permissions.</p>
        </div>
        <button onClick={openAddForm} className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700">+ Add User</button>
      </div>
      {notice && <p className="px-4 py-2 mb-4 text-sm rounded-lg bg-emerald-50 text-emerald-700">{notice}</p>}
      <section className="grid grid-cols-1 gap-4 mb-6 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard title="Total Users" value={users.length} note="Registered users" color="bg-blue-50 text-blue-700" />
        <StatCard title="Active Users" value={activeCount} note="Currently active" color="bg-emerald-50 text-emerald-700" />
        <StatCard title="Inactive Users" value={inactiveCount} note="Disabled accounts" color="bg-red-50 text-red-700" />
      </section>
      <div className="overflow-hidden bg-white border shadow-sm rounded-xl border-slate-200">
        <div className="flex flex-col gap-3 p-5 border-b border-slate-100 lg:flex-row lg:items-center lg:justify-between">
          <div><h2 className="font-bold text-slate-800">All Users</h2><p className="mt-1 text-xs text-slate-500">View and manage registered system users.</p></div>
          <div className="flex flex-col gap-2 sm:flex-row">
            <input type="search" placeholder="Search users..." value={search} onChange={(e) => setSearch(e.target.value)} className={inputStyle + " sm:w-56"} />
            <select value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)} className={inputStyle + " sm:w-40"}><option value="All">All Roles</option><option>Admin</option><option>Manager</option><option>Store Manager</option><option>Driver</option><option>Staff</option></select>
            <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className={inputStyle + " sm:w-36"}><option value="All">All Status</option><option>Active</option><option>Inactive</option></select>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[850px] text-left text-sm">
            <thead className="text-xs tracking-wider uppercase bg-slate-50 text-slate-500">
              <tr><th className="px-5 py-4">User ID</th><th className="px-5 py-4">User Details</th><th className="px-5 py-4">Role</th><th className="px-5 py-4">Store</th><th className="px-5 py-4">Status</th><th className="px-5 py-4 text-center">Actions</th></tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredUsers.map((user) => (
                <tr key={user.id} className="transition hover:bg-slate-50">
                  <td className="px-5 py-4 font-semibold whitespace-nowrap text-slate-600">{String(user.id).slice(-6)}</td>
                  <td className="px-5 py-4"><p className="font-semibold text-slate-800">{user.name}</p><p className="mt-1 text-xs text-slate-500">{user.email}</p></td>
                  <td className="px-5 py-4 text-slate-600">{user.role}</td>
                  <td className="px-5 py-4 text-slate-600">{user.store}</td>
                  <td className="px-5 py-4"><span className={`rounded-full px-3 py-1 text-xs font-semibold ${user.status === "Active" ? "bg-emerald-50 text-emerald-700" : "bg-red-50 text-red-700"}`}>{user.status}</span></td>
                  <td className="px-5 py-4"><div className="flex justify-center gap-2"><button onClick={() => openEditForm(user)} className="rounded-md border border-blue-200 px-3 py-1.5 text-xs font-semibold text-blue-700 hover:bg-blue-50">Edit</button><button onClick={() => handleDelete(user.id)} className="rounded-md border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50">Delete</button></div></td>
                </tr>
              ))}
              {filteredUsers.length === 0 && (<tr><td colSpan="6" className="px-5 py-12 text-center text-slate-500">No users found.</td></tr>)}
            </tbody>
          </table>
        </div>
        <div className="px-5 py-4 text-xs border-t border-slate-100 text-slate-500">Showing {filteredUsers.length} of {users.length} users</div>
      </div>
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto bg-slate-950/50">
          <div className="w-full max-w-lg p-6 my-auto bg-white shadow-xl rounded-2xl">
            <div className="flex items-center justify-between mb-5"><div><h2 className="text-xl font-bold text-slate-800">{editingUser ? "Edit User" : "Add New User"}</h2><p className="mt-1 text-sm text-slate-500">Enter the user information below.</p></div><button onClick={() => setShowForm(false)} className="px-3 py-1 text-xl rounded-lg text-slate-400 hover:bg-slate-100">×</button></div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div><label className="mb-1.5 block text-sm font-medium text-slate-700">Full Name</label><input required value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} className={inputStyle} placeholder="Enter full name" /></div>
              <div><label className="mb-1.5 block text-sm font-medium text-slate-700">Email Address</label><input required type="email" value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} className={inputStyle} placeholder="Enter email address" /></div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div><label className="mb-1.5 block text-sm font-medium text-slate-700">Role</label><select value={formData.role} onChange={(e) => setFormData({ ...formData, role: e.target.value })} className={inputStyle}><option>Admin</option><option>Manager</option><option>Store Manager</option><option>Driver</option><option>Staff</option></select></div>
                <div><label className="mb-1.5 block text-sm font-medium text-slate-700">Status</label><select value={formData.status} onChange={(e) => setFormData({ ...formData, status: e.target.value })} className={inputStyle}><option>Active</option><option>Inactive</option></select></div>
              </div>
              <div><label className="mb-1.5 block text-sm font-medium text-slate-700">Assigned Store</label><input required value={formData.store} onChange={(e) => setFormData({ ...formData, store: e.target.value })} className={inputStyle} placeholder="Enter store name" /></div>
              <div className="flex justify-end gap-3 pt-5 border-t border-slate-100"><button type="button" onClick={() => setShowForm(false)} className="rounded-lg border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50">Cancel</button><button type="submit" className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700">{editingUser ? "Update User" : "Save User"}</button></div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
