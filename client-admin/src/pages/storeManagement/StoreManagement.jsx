import { useMemo, useState, useEffect } from "react";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const emptyForm = { name: "", location: "", manager: "", phone: "", status: "Active" };
const inputStyle = "w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-100";

function StatCard({ title, value, note, color }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <p className="text-sm font-medium text-slate-500">{title}</p>
      <div className="mt-3 flex items-end justify-between">
        <h2 className="text-3xl font-bold text-slate-800">{value}</h2>
        <span className={`rounded-lg px-2.5 py-1 text-xs font-semibold ${color}`}>{note}</span>
      </div>
    </div>
  );
}

export default function StoreManagement() {
  const [stores, setStores] = useState([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [showForm, setShowForm] = useState(false);
  const [editingStore, setEditingStore] = useState(null);
  const [formData, setFormData] = useState(emptyForm);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState("");

  // ✅ MongoDB eken load karanawa!
  const loadStores = async () => {
    try {
      const res = await fetch(`${API}/stores`);
      const j = await res.json();
      const data = j.data || j || [];
      setStores(data.map(x => ({
        id: x._id || x.id,
        _id: x._id || x.id,
        name: x.name || x.storeName || "",
        location: x.location || x.address || "",
        manager: x.manager || x.managerName || "",
        phone: x.phone || x.contact || "",
        status: x.status || "Active",
      })));
    } catch { setNotice("Failed to load - Backend running da?"); }
    finally { setLoading(false); }
  };

  useEffect(() => { loadStores(); }, []);

  const filteredStores = useMemo(() => stores.filter((store) => {
    const matchesSearch = `${store.id} ${store.name} ${store.location} ${store.manager}`.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === "All" || store.status === statusFilter;
    return matchesSearch && matchesStatus;
  }), [stores, search, statusFilter]);

  const activeCount = stores.filter((store) => store.status === "Active").length;
  const inactiveCount = stores.length - activeCount;

  const openAdd = () => { setEditingStore(null); setFormData(emptyForm); setShowForm(true); };
  const openEdit = (store) => {
    setEditingStore(store);
    setFormData({ name: store.name, location: store.location, manager: store.manager, phone: store.phone, status: store.status });
    setShowForm(true);
  };

  // ✅ MongoDB ekata SAVE karanawa!
  const handleSubmit = async (e) => {
    e.preventDefault();
    const payload = { name: formData.name, storeName: formData.name, location: formData.location, manager: formData.manager, managerName: formData.manager, phone: formData.phone, contact: formData.phone, status: formData.status };
    try {
      let res;
      if (editingStore) {
        res = await fetch(`${API}/stores/${editingStore._id || editingStore.id}`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
      } else {
        res = await fetch(`${API}/stores`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
      }
      const j = await res.json();
      if (!res.ok || !j.success) throw new Error(j.message || "Save failed");
      await loadStores();
      setNotice("✅ Saved to MongoDB!");
      setShowForm(false); setEditingStore(null); setFormData(emptyForm);
    } catch (err) { setNotice("❌ " + err.message); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this store?")) return;
    try { await fetch(`${API}/stores/${id}`, { method: "DELETE" }); await loadStores(); }
    catch { setNotice("Delete failed"); }
  };

  if (loading) return <div className="p-8 text-center text-sm text-slate-500">Loading stores from MongoDB...</div>;

  return (
    <div className="min-w-0">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Admin / Store Management</p>
          <h1 className="mt-2 text-3xl font-bold text-slate-800">Store Management</h1>
          <p className="mt-1 text-sm text-slate-500">Manage branches, store locations and managers.</p>
        </div>
        <button onClick={openAdd} className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700">+ Add Store</button>
      </div>
      {notice && <p className="mb-4 rounded-lg bg-emerald-50 px-4 py-2 text-sm text-emerald-700">{notice}</p>}
      <section className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard title="Total Stores" value={stores.length} note="Registered stores" color="bg-blue-50 text-blue-700" />
        <StatCard title="Active Stores" value={activeCount} note="Operational" color="bg-emerald-50 text-emerald-700" />
        <StatCard title="Inactive Stores" value={inactiveCount} note="Not operational" color="bg-red-50 text-red-700" />
      </section>
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col gap-3 border-b border-slate-100 p-5 lg:flex-row lg:items-center lg:justify-between">
          <div><h2 className="font-bold text-slate-800">All Stores</h2><p className="mt-1 text-xs text-slate-500">View and manage registered stores.</p></div>
          <div className="flex flex-col gap-2 sm:flex-row">
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search stores..." className={inputStyle + " sm:w-64"} />
            <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className={inputStyle + " sm:w-40"}><option value="All">All Status</option><option>Active</option><option>Inactive</option></select>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[850px] text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
              <tr><th className="px-5 py-4">Store ID</th><th className="px-5 py-4">Store Name</th><th className="px-5 py-4">Location</th><th className="px-5 py-4">Manager</th><th className="px-5 py-4">Contact</th><th className="px-5 py-4">Status</th><th className="px-5 py-4 text-center">Actions</th></tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredStores.map((store) => (
                <tr key={store.id} className="hover:bg-slate-50">
                  <td className="whitespace-nowrap px-5 py-4 font-semibold text-slate-600">{String(store.id).slice(-6)}</td>
                  <td className="px-5 py-4 font-semibold text-slate-800">{store.name}</td>
                  <td className="px-5 py-4 text-slate-600">{store.location}</td>
                  <td className="px-5 py-4 text-slate-600">{store.manager}</td>
                  <td className="px-5 py-4 text-slate-600">{store.phone}</td>
                  <td className="px-5 py-4"><span className={`rounded-full px-3 py-1 text-xs font-semibold ${store.status === "Active" ? "bg-emerald-50 text-emerald-700" : "bg-red-50 text-red-700"}`}>{store.status}</span></td>
                  <td className="px-5 py-4"><div className="flex justify-center gap-2"><button onClick={() => openEdit(store)} className="rounded-md border border-blue-200 px-3 py-1.5 text-xs font-semibold text-blue-700 hover:bg-blue-50">Edit</button><button onClick={() => handleDelete(store.id)} className="rounded-md border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50">Delete</button></div></td>
                </tr>
              ))}
              {filteredStores.length === 0 && (<tr><td colSpan="7" className="px-5 py-12 text-center text-slate-500">No stores found.</td></tr>)}
            </tbody>
          </table>
        </div>
        <div className="border-t border-slate-100 px-5 py-4 text-xs text-slate-500">Showing {filteredStores.length} of {stores.length} stores</div>
      </div>
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/50 p-4">
          <div className="my-auto w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl">
            <h2 className="mb-5 text-xl font-bold text-slate-800">{editingStore ? "Edit Store" : "Add New Store"}</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              {[["name", "Store Name", "Enter store name"], ["location", "Location", "Enter location"], ["manager", "Store Manager", "Enter manager name"], ["phone", "Contact Number", "Enter phone number"]].map(([key, label, placeholder]) => (
                <div key={key}><label className="mb-1.5 block text-sm font-medium text-slate-700">{label}</label><input required value={formData[key]} onChange={(e) => setFormData({ ...formData, [key]: e.target.value })} placeholder={placeholder} className={inputStyle} /></div>
              ))}
              <div><label className="mb-1.5 block text-sm font-medium text-slate-700">Status</label><select value={formData.status} onChange={(e) => setFormData({ ...formData, status: e.target.value })} className={inputStyle}><option>Active</option><option>Inactive</option></select></div>
              <div className="flex justify-end gap-3 border-t border-slate-100 pt-5"><button type="button" onClick={() => setShowForm(false)} className="rounded-lg border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-600">Cancel</button><button type="submit" className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700">{editingStore ? "Update Store" : "Save Store"}</button></div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
