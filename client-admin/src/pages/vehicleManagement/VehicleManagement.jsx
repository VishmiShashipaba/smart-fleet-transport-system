import { useMemo, useState, useEffect } from "react";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const emptyForm = { registration: "", type: "Van", capacity: "", store: "", status: "Available" };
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

export default function VehicleManagement() {
  const [vehicles, setVehicles] = useState([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [showForm, setShowForm] = useState(false);
  const [editingVehicle, setEditingVehicle] = useState(null);
  const [formData, setFormData] = useState(emptyForm);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState("");

  // ✅ MongoDB eken load karanawa!
  const loadVehicles = async () => {
    try {
      const res = await fetch(`${API}/vehicles`);
      const j = await res.json();
      const data = j.data || j || [];
      setVehicles(data.map(x => ({
        id: x._id || x.id,
        _id: x._id || x.id,
        registration: x.registration || x.number || "",
        type: x.type || x.vehicleType || "Van",
        capacity: x.capacity || "",
        store: x.store || x.storeName || "",
        status: x.status || "Available",
      })));
    } catch { setNotice("Failed to load - Backend running da?"); }
    finally { setLoading(false); }
  };

  useEffect(() => { loadVehicles(); }, []);

  const filteredVehicles = useMemo(() => vehicles.filter((vehicle) => {
    const matchesSearch = `${vehicle.id} ${vehicle.registration} ${vehicle.type} ${vehicle.store}`.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === "All" || vehicle.status === statusFilter;
    return matchesSearch && matchesStatus;
  }), [vehicles, search, statusFilter]);

  const availableCount = vehicles.filter((v) => v.status === "Available").length;
  const tripCount = vehicles.filter((v) => v.status === "On Trip").length;
  const maintenanceCount = vehicles.filter((v) => v.status === "Maintenance").length;

  const openAdd = () => { setEditingVehicle(null); setFormData(emptyForm); setShowForm(true); };
  const openEdit = (vehicle) => {
    setEditingVehicle(vehicle);
    setFormData({ registration: vehicle.registration, type: vehicle.type, capacity: vehicle.capacity, store: vehicle.store, status: vehicle.status });
    setShowForm(true);
  };

  // ✅ MongoDB ekata SAVE karanawa!
  const handleSubmit = async (e) => {
    e.preventDefault();
    const payload = { registration: formData.registration, type: formData.type, vehicleType: formData.type, capacity: formData.capacity, store: formData.store, storeName: formData.store, status: formData.status };
    try {
      let res;
      if (editingVehicle) {
        res = await fetch(`${API}/vehicles/${editingVehicle._id || editingVehicle.id}`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
      } else {
        res = await fetch(`${API}/vehicles`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
      }
      const j = await res.json();
      if (!res.ok || !j.success) throw new Error(j.message || "Save failed");
      await loadVehicles();
      setNotice("✅ Saved to MongoDB!");
      setShowForm(false); setEditingVehicle(null); setFormData(emptyForm);
    } catch (err) { setNotice("❌ " + err.message); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this vehicle?")) return;
    try { await fetch(`${API}/vehicles/${id}`, { method: "DELETE" }); await loadVehicles(); }
    catch { setNotice("Delete failed"); }
  };

  if (loading) return <div className="p-8 text-sm text-center text-slate-500">Loading vehicles from MongoDB...</div>;

  return (
    <div className="min-w-0">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div>
          <p className="text-xs font-semibold tracking-wider uppercase text-slate-500">Admin / Vehicle Management</p>
          <h1 className="mt-2 text-3xl font-bold text-slate-800">Vehicle Management</h1>
          <p className="mt-1 text-sm text-slate-500">Manage fleet vehicles, capacity and availability.</p>
        </div>
        <button onClick={openAdd} className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700">+ Add Vehicle</button>
      </div>
      {notice && <p className="px-4 py-2 mb-4 text-sm rounded-lg bg-emerald-50 text-emerald-700">{notice}</p>}
      <section className="grid grid-cols-1 gap-4 mb-6 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard title="Total Vehicles" value={vehicles.length} note="Registered fleet" color="bg-blue-50 text-blue-700" />
        <StatCard title="Available" value={availableCount} note="Ready to assign" color="bg-emerald-50 text-emerald-700" />
        <StatCard title="On Trip" value={tripCount} note="Currently travelling" color="bg-amber-50 text-amber-700" />
        <StatCard title="Maintenance" value={maintenanceCount} note="Service required" color="bg-red-50 text-red-700" />
      </section>
      <div className="overflow-hidden bg-white border shadow-sm rounded-xl border-slate-200">
        <div className="flex flex-col gap-3 p-5 border-b border-slate-100 lg:flex-row lg:items-center lg:justify-between">
          <div><h2 className="font-bold text-slate-800">All Vehicles</h2><p className="mt-1 text-xs text-slate-500">View and manage registered fleet vehicles.</p></div>
          <div className="flex flex-col gap-2 sm:flex-row">
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search vehicles..." className={inputStyle + " sm:w-64"} />
            <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className={inputStyle + " sm:w-44"}><option value="All">All Status</option><option>Available</option><option>On Trip</option><option>Maintenance</option></select>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[850px] text-left text-sm">
            <thead className="text-xs tracking-wider uppercase bg-slate-50 text-slate-500">
              <tr><th className="px-5 py-4">Vehicle ID</th><th className="px-5 py-4">Registration</th><th className="px-5 py-4">Vehicle Type</th><th className="px-5 py-4">Capacity</th><th className="px-5 py-4">Assigned Store</th><th className="px-5 py-4">Status</th><th className="px-5 py-4 text-center">Actions</th></tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredVehicles.map((vehicle) => (
                <tr key={vehicle.id} className="hover:bg-slate-50">
                  <td className="px-5 py-4 font-semibold whitespace-nowrap text-slate-600">{String(vehicle.id).slice(-6)}</td>
                  <td className="px-5 py-4 font-semibold text-slate-800">{vehicle.registration}</td>
                  <td className="px-5 py-4 text-slate-600">{vehicle.type}</td>
                  <td className="px-5 py-4 text-slate-600">{vehicle.capacity}</td>
                  <td className="px-5 py-4 text-slate-600">{vehicle.store}</td>
                  <td className="px-5 py-4"><span className={`rounded-full px-3 py-1 text-xs font-semibold ${vehicle.status === "Available" ? "bg-emerald-50 text-emerald-700" : vehicle.status === "On Trip" ? "bg-amber-50 text-amber-700" : "bg-red-50 text-red-700"}`}>{vehicle.status}</span></td>
                  <td className="px-5 py-4"><div className="flex justify-center gap-2"><button onClick={() => openEdit(vehicle)} className="rounded-md border border-blue-200 px-3 py-1.5 text-xs font-semibold text-blue-700 hover:bg-blue-50">Edit</button><button onClick={() => handleDelete(vehicle.id)} className="rounded-md border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50">Delete</button></div></td>
                </tr>
              ))}
              {filteredVehicles.length === 0 && (<tr><td colSpan="7" className="px-5 py-12 text-center text-slate-500">No vehicles found.</td></tr>)}
            </tbody>
          </table>
        </div>
        <div className="px-5 py-4 text-xs border-t border-slate-100 text-slate-500">Showing {filteredVehicles.length} of {vehicles.length} vehicles</div>
      </div>
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto bg-slate-950/50">
          <div className="w-full max-w-lg p-6 my-auto bg-white shadow-xl rounded-2xl">
            <h2 className="mb-5 text-xl font-bold text-slate-800">{editingVehicle ? "Edit Vehicle" : "Add New Vehicle"}</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div><label className="mb-1.5 block text-sm font-medium text-slate-700">Registration Number</label><input required value={formData.registration} onChange={(e) => setFormData({ ...formData, registration: e.target.value })} placeholder="e.g. WP CAB 4821" className={inputStyle} /></div>
              <div><label className="mb-1.5 block text-sm font-medium text-slate-700">Vehicle Type</label><select value={formData.type} onChange={(e) => setFormData({ ...formData, type: e.target.value })} className={inputStyle}><option>Van</option><option>Lorry</option><option>Truck</option><option>Car</option><option>Bus</option></select></div>
              <div><label className="mb-1.5 block text-sm font-medium text-slate-700">Load Capacity</label><input required value={formData.capacity} onChange={(e) => setFormData({ ...formData, capacity: e.target.value })} placeholder="e.g. 1000 kg" className={inputStyle} /></div>
              <div><label className="mb-1.5 block text-sm font-medium text-slate-700">Assigned Store</label><input required value={formData.store} onChange={(e) => setFormData({ ...formData, store: e.target.value })} placeholder="Enter store name" className={inputStyle} /></div>
              <div><label className="mb-1.5 block text-sm font-medium text-slate-700">Status</label><select value={formData.status} onChange={(e) => setFormData({ ...formData, status: e.target.value })} className={inputStyle}><option>Available</option><option>On Trip</option><option>Maintenance</option></select></div>
              <div className="flex justify-end gap-3 pt-5 border-t border-slate-100"><button type="button" onClick={() => setShowForm(false)} className="rounded-lg border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-600">Cancel</button><button type="submit" className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700">{editingVehicle ? "Update Vehicle" : "Save Vehicle"}</button></div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
