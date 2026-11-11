import { useState } from 'react';

const summaryCards = [
  { label: 'Available', value: '09', note: 'Ready to assign', color: 'text-emerald-600' },
  { label: 'On a trip', value: '05', note: 'Currently travelling', color: 'text-amber-600' },
  { label: 'In maintenance', value: '02', note: 'Unavailable today', color: 'text-blue-600' },
  { label: 'Unallocated', value: '03', note: 'Bookings to resolve', color: 'text-red-600' },
];

const vehicles = [
  ['VH-024', 'Toyota Hiace', 'Colombo Central', 'Ready'],
  ['VH-018', 'Isuzu Journey', 'Kandy Branch', 'Ready'],
  ['VH-011', 'Mitsubishi Rosa', 'Galle Store', 'On a trip'],
];

export default function VehicleAllocation() {
  const [showAddForm, setShowAddForm] = useState(false);
  const [vehicleList, setVehicleList] = useState(vehicles);
  const [newVehicle, setNewVehicle] = useState({ id: '', type: '', store: 'Colombo Central' });
  const [assignedBooking, setAssignedBooking] = useState(null);
  const [formError, setFormError] = useState('');

  const addVehicle = (event) => {
    event.preventDefault();
    if (!newVehicle.id.trim() || !newVehicle.type.trim()) {
      setFormError('Vehicle ID and vehicle type are required.');
      return;
    }
    setVehicleList([...vehicleList, [newVehicle.id.trim(), newVehicle.type.trim(), newVehicle.store, 'Ready']]);
    setNewVehicle({ id: '', type: '', store: 'Colombo Central' });
    setFormError('');
    setShowAddForm(false);
  };

  return (
    <div>
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-500">
            Operations / Vehicle Allocation
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">Vehicle allocation</h1>
          <p className="mt-1 text-sm text-slate-500">Match each booking with an available vehicle and driver.</p>
        </div>
        <button
          type="button"
          onClick={() => setShowAddForm((isVisible) => !isVisible)}
          className="rounded-lg bg-cyan-950 px-5 py-3 text-sm font-bold text-white shadow-md transition hover:bg-cyan-800"
        >
          + Add vehicle
        </button>
      </div>

      <section className="mt-6 grid grid-cols-4 gap-4" aria-label="Vehicle allocation summary">
        {summaryCards.map(({ label, value, note, color }) => (
          <article key={label} className="rounded-b-lg border border-slate-200 bg-white px-4 py-3 shadow-md">
            <p className="text-xs uppercase text-slate-500">{label}</p>
            <div className="mt-1 flex items-baseline gap-4">
              <p className="text-3xl font-bold text-slate-700">{value}</p>
              <p className={`text-xs font-semibold ${color}`}>{note}</p>
            </div>
          </article>
        ))}
      </section>

      {showAddForm && (
        <form onSubmit={addVehicle} className="mt-7 rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex flex-wrap items-end gap-4">
          <label className="flex-1 text-xs font-semibold text-slate-600">
            Vehicle ID
            <input value={newVehicle.id} onChange={(event) => setNewVehicle({ ...newVehicle, id: event.target.value })} placeholder="VH-025" className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm font-normal outline-none focus:border-cyan-700" />
          </label>
          <label className="flex-1 text-xs font-semibold text-slate-600">
            Vehicle type
            <input value={newVehicle.type} onChange={(event) => setNewVehicle({ ...newVehicle, type: event.target.value })} placeholder="Toyota Hiace" className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm font-normal outline-none focus:border-cyan-700" />
          </label>
          <label className="flex-1 text-xs font-semibold text-slate-600">
            Store
            <select value={newVehicle.store} onChange={(event) => setNewVehicle({ ...newVehicle, store: event.target.value })} className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm font-normal">
              <option>Colombo Central</option>
              <option>Kandy Branch</option>
              <option>Galle Store</option>
            </select>
          </label>
            <button type="submit" className="rounded-md bg-cyan-950 px-4 py-2 text-sm font-semibold text-white">Save vehicle</button>
          </div>
          {formError && <p className="mt-3 text-xs font-semibold text-red-600" role="alert">{formError}</p>}
        </form>
      )}

      <section className="mt-6 grid gap-5 lg:grid-cols-[minmax(180px,0.8fr)_minmax(0,2fr)]">
        <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h2 className="font-bold text-slate-800">Availability overview</h2>
            <span className="text-xs text-slate-500">Today</span>
          </div>
          <div className="mt-4 space-y-3">
            {['Ready to assign', 'Currently travelling', 'In maintenance'].map((label, index) => (
              <div key={label} className="flex items-center justify-between rounded-md bg-slate-50 px-3 py-3 text-xs">
                <span className="text-slate-600">{label}</span>
                <span className={`font-bold ${index === 0 ? 'text-emerald-600' : index === 1 ? 'text-amber-600' : 'text-blue-600'}`}>{['09', '05', '02'][index]}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm lg:col-start-2">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h2 className="font-bold text-slate-800">Fleet vehicles</h2>
            <span className="text-xs text-slate-500">{vehicleList.length} vehicles shown</span>
          </div>
          <table className="mt-3 w-full text-left text-sm">
            <thead className="text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="py-2">Vehicle</th>
                <th className="py-2">Type</th>
                <th className="py-2">Current store</th>
                <th className="py-2">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {vehicleList.map(([id, type, store, status]) => (
                <tr key={id}>
                  <td className="py-3 font-semibold text-slate-700">{id}</td>
                  <td className="py-3 text-slate-600">{type}</td>
                  <td className="py-3 text-slate-600">{store}</td>
                  <td className={`py-3 font-semibold ${status === 'Ready' ? 'text-emerald-600' : 'text-amber-600'}`}>{status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm lg:col-start-1">
          <h2 className="font-bold text-slate-800">Unallocated bookings</h2>
          <p className="mt-1 text-xs text-slate-500">Assign an available vehicle to resolve these requests.</p>
          <div className="mt-4 space-y-3">
            {['BK-1045 · Colombo - Galle', 'BK-1047 · Galle - Colombo', 'BK-1042 · Colombo - Kandy'].map((booking) => (
              <div key={booking} className="flex items-center justify-between rounded-md bg-slate-50 px-3 py-3 text-xs">
                <span className="text-slate-600">{booking}</span>
                <button type="button" onClick={() => setAssignedBooking(booking)} className="font-bold text-emerald-700">
                  {assignedBooking === booking ? 'Assigned' : 'Assign'}
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
