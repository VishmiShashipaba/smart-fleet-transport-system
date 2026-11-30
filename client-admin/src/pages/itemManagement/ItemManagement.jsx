
import { useMemo, useState } from "react";

const initialItems = [
  { id: "ITM-001", name: "Rice 5kg", category: "Food", quantity: 48, store: "Colombo Central", status: "Available" },
  { id: "ITM-002", name: "Sugar 1kg", category: "Food", quantity: 44, store: "Kandy Branch", status: "Available" },
  { id: "ITM-003", name: "Cooking Oil 1L", category: "Grocery", quantity: 8, store: "Galle Store", status: "Low Stock" },
  { id: "ITM-004", name: "Water Bottle", category: "Beverages", quantity: 0, store: "Negombo Branch", status: "Out of Stock" },
  { id: "ITM-005", name: "Soap Pack", category: "Household", quantity: 32, store: "Colombo Central", status: "Available" },
  { id: "ITM-006", name: "Milk Powder", category: "Dairy", quantity: 6, store: "Kandy Branch", status: "Low Stock" },
];

const emptyForm = {
  name: "",
  category: "Food",
  quantity: "",
  store: "",
};

const inputStyle = "w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-100";

function getStatus(quantity) {
  if (quantity === 0) return "Out of Stock";
  if (quantity <= 10) return "Low Stock";
  return "Available";
}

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

export default function ItemManagement() {
  const [items, setItems] = useState(initialItems);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [showForm, setShowForm] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [formData, setFormData] = useState(emptyForm);

  const filteredItems = useMemo(() => items.filter((item) => {
    const matchesSearch = `${item.id} ${item.name} ${item.category} ${item.store}`.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = categoryFilter === "All" || item.category === categoryFilter;
    return matchesSearch && matchesCategory;
  }), [items, search, categoryFilter]);

  const lowStockCount = items.filter((item) => item.quantity > 0 && item.quantity <= 10).length;
  const outOfStockCount = items.filter((item) => item.quantity === 0).length;
  const totalQuantity = items.reduce((total, item) => total + item.quantity, 0);

  const openAdd = () => {
    setEditingItem(null);
    setFormData(emptyForm);
    setShowForm(true);
  };

  const openEdit = (item) => {
    setEditingItem(item);
    setFormData({
      name: item.name,
      category: item.category,
      quantity: String(item.quantity),
      store: item.store,
    });
    setShowForm(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const quantity = Number(formData.quantity);

    const updatedData = {
      ...formData,
      quantity,
      status: getStatus(quantity),
    };

    if (editingItem) {
      setItems((prev) => prev.map((item) =>
        item.id === editingItem.id ? { ...item, ...updatedData } : item
      ));
    } else {
      setItems((prev) => [{
        id: `ITM-${String(Date.now()).slice(-5)}`,
        ...updatedData,
      }, ...prev]);
    }

    setShowForm(false);
    setEditingItem(null);
    setFormData(emptyForm);
  };

  const handleDelete = (id) => {
    if (window.confirm("Are you sure you want to delete this item?")) {
      setItems((prev) => prev.filter((item) => item.id !== id));
    }
  };

  return (
    <div className="min-w-0">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Admin / Item Management</p>
          <h1 className="mt-2 text-3xl font-bold text-slate-800">Item Management</h1>
          <p className="mt-1 text-sm text-slate-500">Manage store items, categories and stock quantities.</p>
        </div>
        <button onClick={openAdd} className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700">+ Add Item</button>
      </div>

      <section className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard title="Total Items" value={items.length} note="Registered items" color="bg-blue-50 text-blue-700" />
        <StatCard title="Total Stock" value={totalQuantity} note="Units available" color="bg-emerald-50 text-emerald-700" />
        <StatCard title="Low Stock" value={lowStockCount} note="Need restocking" color="bg-amber-50 text-amber-700" />
        <StatCard title="Out of Stock" value={outOfStockCount} note="Unavailable" color="bg-red-50 text-red-700" />
      </section>

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col gap-3 border-b border-slate-100 p-5 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="font-bold text-slate-800">All Items</h2>
            <p className="mt-1 text-xs text-slate-500">View and manage inventory items.</p>
          </div>
          <div className="flex flex-col gap-2 sm:flex-row">
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search items..." className={inputStyle + " sm:w-64"} />
            <select value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)} className={inputStyle + " sm:w-44"}>
              <option value="All">All Categories</option>
              <option>Food</option>
              <option>Grocery</option>
              <option>Beverages</option>
              <option>Household</option>
              <option>Dairy</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[850px] text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-5 py-4">Item ID</th>
                <th className="px-5 py-4">Item Name</th>
                <th className="px-5 py-4">Category</th>
                <th className="px-5 py-4">Quantity</th>
                <th className="px-5 py-4">Store</th>
                <th className="px-5 py-4">Status</th>
                <th className="px-5 py-4 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredItems.map((item) => (
                <tr key={item.id} className="hover:bg-slate-50">
                  <td className="whitespace-nowrap px-5 py-4 font-semibold text-slate-600">{item.id}</td>
                  <td className="px-5 py-4 font-semibold text-slate-800">{item.name}</td>
                  <td className="px-5 py-4 text-slate-600">{item.category}</td>
                  <td className="px-5 py-4 font-semibold text-slate-700">{item.quantity}</td>
                  <td className="px-5 py-4 text-slate-600">{item.store}</td>
                  <td className="px-5 py-4">
                    <span className={`rounded-full px-3 py-1 text-xs font-semibold ${
                      item.status === "Available" ? "bg-emerald-50 text-emerald-700" :
                      item.status === "Low Stock" ? "bg-amber-50 text-amber-700" :
                      "bg-red-50 text-red-700"
                    }`}>{item.status}</span>
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex justify-center gap-2">
                      <button onClick={() => openEdit(item)} className="rounded-md border border-blue-200 px-3 py-1.5 text-xs font-semibold text-blue-700 hover:bg-blue-50">Edit</button>
                      <button onClick={() => handleDelete(item.id)} className="rounded-md border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50">Delete</button>
                    </div>
                  </td>
                </tr>
              ))}
              {filteredItems.length === 0 && (
                <tr><td colSpan="7" className="px-5 py-12 text-center text-slate-500">No items found.</td></tr>
              )}
            </tbody>
          </table>
        </div>
        <div className="border-t border-slate-100 px-5 py-4 text-xs text-slate-500">Showing {filteredItems.length} of {items.length} items</div>
      </div>

      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/50 p-4">
          <div className="my-auto w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl">
            <h2 className="mb-5 text-xl font-bold text-slate-800">{editingItem ? "Edit Item" : "Add New Item"}</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">Item Name</label>
                <input required value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} placeholder="Enter item name" className={inputStyle} />
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">Category</label>
                <select value={formData.category} onChange={(e) => setFormData({ ...formData, category: e.target.value })} className={inputStyle}>
                  <option>Food</option>
                  <option>Grocery</option>
                  <option>Beverages</option>
                  <option>Household</option>
                  <option>Dairy</option>
                </select>
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">Quantity</label>
                <input required type="number" min="0" value={formData.quantity} onChange={(e) => setFormData({ ...formData, quantity: e.target.value })} placeholder="Enter quantity" className={inputStyle} />
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">Store</label>
                <input required value={formData.store} onChange={(e) => setFormData({ ...formData, store: e.target.value })} placeholder="Enter store name" className={inputStyle} />
              </div>
              <div className="flex justify-end gap-3 border-t border-slate-100 pt-5">
                <button type="button" onClick={() => setShowForm(false)} className="rounded-lg border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-600">Cancel</button>
                <button type="submit" className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700">{editingItem ? "Update Item" : "Save Item"}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

