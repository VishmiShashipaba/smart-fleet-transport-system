
import { useMemo, useState } from "react";

const initialVehicles = [
  { id: "VEH-001", registration: "WP CAB 4821", type: "Van", capacity: "1000 kg", store: "Colombo Central", status: "Available" },
  { id: "VEH-002", registration: "WP CAA 1234", type: "Lorry", capacity: "3500 kg", store: "Kandy Branch", status: "On Trip" },
  { id: "VEH-003", registration: "SP BAA 5678", type: "Truck", capacity: "5000 kg", store: "Galle Store", status: "Available" },
  { id: "VEH-004", registration: "WP CAD 9876", type: "Van", capacity: "1200 kg", store: "Negombo Branch", status: "Maintenance" },
  { id: "VEH-005", registration: "CP BCA 2468", type: "Lorry", capacity: "3000 kg", store: "Kandy Branch", status: "Available" },
];

const emptyForm = {
  registration: "",
  type: "Van",
  capacity: "",
  store: "",
  status: "Available",
};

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

export default function VehicleManagement() {
  const [vehicles, setVehicles] = useState(initialVehicles);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [showForm, setShowForm] = useState(false);
  const [editingVehicle, setEditingVehicle] = useState(null);
  const [formData, setFormData] = useState(emptyForm);

  const filteredVehicles = useMemo(() => vehicles.filter((vehicle) => {
    const matchesSearch = `${vehicle.id} ${vehicle.registration} ${vehicle.type} ${vehicle.store}`.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === "All" || vehicle.status === statusFilter;
    return matchesSearch && matchesStatus;
  }), [vehicles, search, statusFilter]);

  const availableCount = vehicles.filter((v) => v.status === "Available").length;
  const tripCount = vehicles.filter((v) => v.status === "On Trip").length;
  const maintenanceCount = vehicles.filter((v) => v.status === "Maintenance").length;

  const openAdd = () => {
    setEditingVehicle(null);
    setFormData(emptyForm);
    setShowForm(true);
  };

  const openEdit = (vehicle) => {
    setEditingVehicle(vehicle);
    setFormData({
      registration: vehicle.registration,
      type: vehicle.type,
      capacity: vehicle.capacity,
      store: vehicle.store,
      status: vehicle.status,
    });
    setShowForm(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (editingVehicle) {
      setVehicles((prev) => prev.map((vehicle) =>
        vehicle.id === editingVehicle.id ? { ...vehicle, ...formData } : vehicle
      ));
    } else {
      setVehicles((prev) => [{
        id: `VEH-${String(Date.now()).slice(-5)}`,
        ...formData,
      }, ...prev]);
    }

    setShowForm(false);
    setEditingVehicle(null);
    setFormData(emptyForm);
  };

  const handleDelete = (id) => {
    if (window.confirm("Are you sure you want to delete this vehicle?")) {
      setVehicles((prev) => prev.filter((vehicle) => vehicle.id !== id));
    }
  };

  return (
    <div className="min-w-0">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Admin / Vehicle Management</p>
          <h1 className="mt-2 text-3xl font-bold text-slate-800">Vehicle Management</h1>
          <p className="mt-1 text-sm text-slate-500">Manage fleet vehicles, capacity and availability.</p>
        </div>
        <button onClick={openAdd} className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700">+ Add Vehicle</button>
      </div>

      <section className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard title="Total Vehicles" value={vehicles.length} note="Registered fleet" color="bg-blue-50 text-blue-700" />
        <StatCard title="Available" value={availableCount} note="Ready to assign" color="bg-emerald-50 text-emerald-700" />
        <StatCard title="On Trip" value={tripCount} note="Currently travelling" color="bg-amber-50 text-amber-700" />
        <StatCard title="Maintenance" value={maintenanceCount} note="Service required" color="bg-red-50 text-red-700" />
      </section>

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col gap-3 border-b border-slate-100 p-5 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="font-bold text-slate-800">All Vehicles</h2>
            <p className="mt-1 text-xs text-slate-500">View and manage registered fleet vehicles.</p>
          </div>
          <div className="flex flex-col gap-2 sm:flex-row">
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search vehicles..." className={inputStyle + " sm:w-64"} />
            <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className={inputStyle + " sm:w-44"}>
              <option value="All">All Status</option>
              <option>Available</option>
              <option>On Trip</option>
              <option>Maintenance</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[850px] text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-5 py-4">Vehicle ID</th>
                <th className="px-5 py-4">Registration</th>
                <th className="px-5 py-4">Vehicle Type</th>
                <th className="px-5 py-4">Capacity</th>
                <th className="px-5 py-4">Assigned Store</th>
                <th className="px-5 py-4">Status</th>
                <th className="px-5 py-4 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredVehicles.map((vehicle) => (
                <tr key={vehicle.id} className="hover:bg-slate-50">
                  <td className="whitespace-nowrap px-5 py-4 font-semibold text-slate-600">{vehicle.id}</td>
                  <td className="px-5 py-4 font-semibold text-slate-800">{vehicle.registration}</td>
                  <td className="px-5 py-4 text-slate-600">{vehicle.type}</td>
                  <td className="px-5 py-4 text-slate-600">{vehicle.capacity}</td>
                  <td className="px-5 py-4 text-slate-600">{vehicle.store}</td>
                  <td className="px-5 py-4">
                    <span className={`rounded-full px-3 py-1 text-xs font-semibold ${
                      vehicle.status === "Available" ? "bg-emerald-50 text-emerald-700" :
                      vehicle.status === "On Trip" ? "bg-amber-50 text-amber-700" :
                      "bg-red-50 text-red-700"
                    }`}>{vehicle.status}</span>
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex justify-center gap-2">
                      <button onClick={() => openEdit(vehicle)} className="rounded-md border border-blue-200 px-3 py-1.5 text-xs font-semibold text-blue-700 hover:bg-blue-50">Edit</button>
                      <button onClick={() => handleDelete(vehicle.id)} className="rounded-md border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50">Delete</button>
                    </div>
                  </td>
                </tr>
              ))}
              {filteredVehicles.length === 0 && (
                <tr><td colSpan="7" className="px-5 py-12 text-center text-slate-500">No vehicles found.</td></tr>
              )}
            </tbody>
          </table>
        </div>
        <div className="border-t border-slate-100 px-5 py-4 text-xs text-slate-500">Showing {filteredVehicles.length} of {vehicles.length} vehicles</div>
      </div>

      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/50 p-4">
          <div className="my-auto w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl">
            <h2 className="mb-5 text-xl font-bold text-slate-800">{editingVehicle ? "Edit Vehicle" : "Add New Vehicle"}</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">Registration Number</label>
                <input required value={formData.registration} onChange={(e) => setFormData({ ...formData, registration: e.target.value })} placeholder="e.g. WP CAB 4821" className={inputStyle} />
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">Vehicle Type</label>
                <select value={formData.type} onChange={(e) => setFormData({ ...formData, type: e.target.value })} className={inputStyle}>
                  <option>Van</option>
                  <option>Lorry</option>
                  <option>Truck</option>
                  <option>Car</option>
                  <option>Bus</option>
                </select>
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">Load Capacity</label>
                <input required value={formData.capacity} onChange={(e) => setFormData({ ...formData, capacity: e.target.value })} placeholder="e.g. 1000 kg" className={inputStyle} />
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">Assigned Store</label>
                <input required value={formData.store} onChange={(e) => setFormData({ ...formData, store: e.target.value })} placeholder="Enter store name" className={inputStyle} />
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">Status</label>
                <select value={formData.status} onChange={(e) => setFormData({ ...formData, status: e.target.value })} className={inputStyle}>
                  <option>Available</option>
                  <option>On Trip</option>
                  <option>Maintenance</option>
                </select>
              </div>
              <div className="flex justify-end gap-3 border-t border-slate-100 pt-5">
                <button type="button" onClick={() => setShowForm(false)} className="rounded-lg border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-600">Cancel</button>
                <button type="submit" className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700">{editingVehicle ? "Update Vehicle" : "Save Vehicle"}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
