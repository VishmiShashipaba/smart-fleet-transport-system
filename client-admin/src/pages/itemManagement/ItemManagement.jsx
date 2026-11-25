import { useMemo, useState, useEffect } from "react";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const emptyForm = { name: "", category: "Food", quantity: "", store: "" };
const inputStyle = "w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-100";

function getStatus(quantity) {
  if (quantity === 0) return "Out of Stock";
  if (quantity <= 10) return "Low Stock";
  return "Available";
}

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

export default function ItemManagement() {
  const [items, setItems] = useState([]);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [showForm, setShowForm] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [formData, setFormData] = useState(emptyForm);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState("");

  // ✅ Backend eken load karanawa - MongoDB eken!
  const loadItems = async () => {
    try {
      const res = await fetch(`${API}/items`);
      const j = await res.json();
      const data = j.data || j || [];
      setItems(data.map(x => ({
        id: x._id || x.id,
        _id: x._id || x.id,
        name: x.name || x.itemName || "",
        category: x.category || "Food",
        quantity: Number(x.quantity ?? x.stock ?? 0),
        store: x.store || x.storeName || "",
        status: x.status || getStatus(Number(x.quantity ?? x.stock ?? 0)),
      })));
    } catch { setNotice("Failed to load - Backend running da?"); }
    finally { setLoading(false); }
  };

  useEffect(() => { loadItems(); }, []);

  const filteredItems = useMemo(() => items.filter((item) => {
    const matchesSearch = `${item.id} ${item.name} ${item.category} ${item.store}`.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = categoryFilter === "All" || item.category === categoryFilter;
    return matchesSearch && matchesCategory;
  }), [items, search, categoryFilter]);

  const lowStockCount = items.filter((item) => item.quantity > 0 && item.quantity <= 10).length;
  const outOfStockCount = items.filter((item) => item.quantity === 0).length;
  const totalQuantity = items.reduce((total, item) => total + item.quantity, 0);

  const openAdd = () => { setEditingItem(null); setFormData(emptyForm); setShowForm(true); };
  const openEdit = (item) => {
    setEditingItem(item);
    setFormData({ name: item.name, category: item.category, quantity: String(item.quantity), store: item.store });
    setShowForm(true);
  };

  // ✅ Backend ekata SAVE karanawa - MongoDB ekata!
  const handleSubmit = async (e) => {
    e.preventDefault();
    const quantity = Number(formData.quantity);
    const payload = { name: formData.name, itemName: formData.name, category: formData.category, quantity, stock: quantity, store: formData.store, storeName: formData.store, status: getStatus(quantity) };
    try {
      let res;
      if (editingItem) {
        res = await fetch(`${API}/items/${editingItem._id || editingItem.id}`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
      } else {
        res = await fetch(`${API}/items`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
      }
      const j = await res.json();
      if (!res.ok || !j.success) throw new Error(j.message || "Save failed");
      await loadItems();
      setNotice("✅ Saved to MongoDB!");
      setShowForm(false); setEditingItem(null); setFormData(emptyForm);
    } catch (err) { setNotice("❌ " + err.message); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this item?")) return;
    try {
      await fetch(`${API}/items/${id}`, { method: "DELETE" });
      await loadItems();
    } catch { setNotice("Delete failed"); }
  };

  if (loading) return <div className="p-8 text-sm text-center text-slate-500">Loading items from MongoDB...</div>;

  return (
    <div className="min-w-0">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div>
          <p className="text-xs font-semibold tracking-wider uppercase text-slate-500">Admin / Item Management</p>
          <h1 className="mt-2 text-3xl font-bold text-slate-800">Item Management</h1>
          <p className="mt-1 text-sm text-slate-500">Manage store items, categories and stock quantities.</p>
        </div>
        <button onClick={openAdd} className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700">+ Add Item</button>
      </div>
      {notice && <p className="px-4 py-2 mb-4 text-sm rounded-lg bg-emerald-50 text-emerald-700">{notice}</p>}
      <section className="grid grid-cols-1 gap-4 mb-6 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard title="Total Items" value={items.length} note="Registered items" color="bg-blue-50 text-blue-700" />
        <StatCard title="Total Stock" value={totalQuantity} note="Units available" color="bg-emerald-50 text-emerald-700" />
        <StatCard title="Low Stock" value={lowStockCount} note="Need restocking" color="bg-amber-50 text-amber-700" />
        <StatCard title="Out of Stock" value={outOfStockCount} note="Unavailable" color="bg-red-50 text-red-700" />
      </section>
      <div className="overflow-hidden bg-white border shadow-sm rounded-xl border-slate-200">
        <div className="flex flex-col gap-3 p-5 border-b border-slate-100 lg:flex-row lg:items-center lg:justify-between">
          <div><h2 className="font-bold text-slate-800">All Items</h2><p className="mt-1 text-xs text-slate-500">View and manage inventory items.</p></div>
          <div className="flex flex-col gap-2 sm:flex-row">
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search items..." className={inputStyle + " sm:w-64"} />
            <select value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)} className={inputStyle + " sm:w-44"}>
              <option value="All">All Categories</option><option>Food</option><option>Grocery</option><option>Beverages</option><option>Household</option><option>Dairy</option>
            </select>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[850px] text-left text-sm">
            <thead className="text-xs tracking-wider uppercase bg-slate-50 text-slate-500">
              <tr><th className="px-5 py-4">Item ID</th><th className="px-5 py-4">Item Name</th><th className="px-5 py-4">Category</th><th className="px-5 py-4">Quantity</th><th className="px-5 py-4">Store</th><th className="px-5 py-4">Status</th><th className="px-5 py-4 text-center">Actions</th></tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredItems.map((item) => (
                <tr key={item.id} className="hover:bg-slate-50">
                  <td className="px-5 py-4 font-semibold whitespace-nowrap text-slate-600">{String(item.id).slice(-6)}</td>
                  <td className="px-5 py-4 font-semibold text-slate-800">{item.name}</td>
                  <td className="px-5 py-4 text-slate-600">{item.category}</td>
                  <td className="px-5 py-4 font-semibold text-slate-700">{item.quantity}</td>
                  <td className="px-5 py-4 text-slate-600">{item.store}</td>
                  <td className="px-5 py-4"><span className={`rounded-full px-3 py-1 text-xs font-semibold ${item.status === "Available" ? "bg-emerald-50 text-emerald-700" : item.status === "Low Stock" ? "bg-amber-50 text-amber-700" : "bg-red-50 text-red-700"}`}>{item.status}</span></td>
                  <td className="px-5 py-4"><div className="flex justify-center gap-2"><button onClick={() => openEdit(item)} className="rounded-md border border-blue-200 px-3 py-1.5 text-xs font-semibold text-blue-700 hover:bg-blue-50">Edit</button><button onClick={() => handleDelete(item.id)} className="rounded-md border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50">Delete</button></div></td>
                </tr>
              ))}
              {filteredItems.length === 0 && (<tr><td colSpan="7" className="px-5 py-12 text-center text-slate-500">No items found.</td></tr>)}
            </tbody>
          </table>
        </div>
        <div className="px-5 py-4 text-xs border-t border-slate-100 text-slate-500">Showing {filteredItems.length} of {items.length} items</div>
      </div>
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto bg-slate-950/50">
          <div className="w-full max-w-lg p-6 my-auto bg-white shadow-xl rounded-2xl">
            <h2 className="mb-5 text-xl font-bold text-slate-800">{editingItem ? "Edit Item" : "Add New Item"}</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div><label className="mb-1.5 block text-sm font-medium text-slate-700">Item Name</label><input required value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} placeholder="Enter item name" className={inputStyle} /></div>
              <div><label className="mb-1.5 block text-sm font-medium text-slate-700">Category</label><select value={formData.category} onChange={(e) => setFormData({ ...formData, category: e.target.value })} className={inputStyle}><option>Food</option><option>Grocery</option><option>Beverages</option><option>Household</option><option>Dairy</option></select></div>
              <div><label className="mb-1.5 block text-sm font-medium text-slate-700">Quantity</label><input required type="number" min="0" value={formData.quantity} onChange={(e) => setFormData({ ...formData, quantity: e.target.value })} placeholder="Enter quantity" className={inputStyle} /></div>
              <div><label className="mb-1.5 block text-sm font-medium text-slate-700">Store</label><input required value={formData.store} onChange={(e) => setFormData({ ...formData, store: e.target.value })} placeholder="Enter store name" className={inputStyle} /></div>
              <div className="flex justify-end gap-3 pt-5 border-t border-slate-100"><button type="button" onClick={() => setShowForm(false)} className="rounded-lg border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-600">Cancel</button><button type="submit" className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700">{editingItem ? "Update Item" : "Save Item"}</button></div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
