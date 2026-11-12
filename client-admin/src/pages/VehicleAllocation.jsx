import { useMemo, useState } from 'react';

const summaryCards = [
  { label: 'Available', value: '09', note: 'Ready to assign', tone: 'green' },
  { label: 'On a trip', value: '05', note: 'Currently travelling', tone: 'amber' },
  { label: 'In maintenance', value: '02', note: 'Unavailable today', tone: 'blue' },
  { label: 'Unallocated', value: '03', note: 'Bookings to resolve', tone: 'red' },
];

const requests = [
  { id: 'BK-1045', route: 'Colombo → Galle', time: '11:30 AM', detail: 'Truck / 8 supply boxes', store: 'Colombo Central', state: 'Selected' },
  { id: 'BK-1047', route: 'Galle → Colombo', time: '09:15 AM', detail: 'Truck / 8 supply boxes', store: 'Colombo Central', state: 'Pending' },
  { id: 'BK-1042', route: 'Colombo → Kandy', time: '03:00 PM', detail: 'Van / 5 people', store: 'Colombo Central', state: 'Pending' },
];

const vehicles = [
  { id: 'WP CAB 4821', type: 'Van · 8 seats · 450 kg', store: 'Colombo Central', driver: 'S. Kumara', availability: 'Next free 12:00 PM', state: 'Selected', tone: 'selected' },
  { id: 'WP CAB 1820', type: 'Van · 8 seats · 400 kg', store: 'Colombo Central', driver: 'H. Lakmal', availability: 'Free all day', state: 'Available', tone: 'available' },
  { id: 'WP CBF 5602', type: 'Van · 6 seats · 350 kg', store: 'Galle Store', driver: 'P. Nimal', availability: 'Free at 01:00 PM', state: 'Available', tone: 'available' },
  { id: 'WP KX 6829', type: 'Car · 4 seats · 180 kg', store: 'Kandy Branch', driver: 'Not assigned', availability: 'Schedule overlap', state: 'Conflict', tone: 'conflict' },
];

const toneStyles = {
  green: { value: 'text-slate-700', note: 'text-emerald-600' },
  amber: { value: 'text-slate-700', note: 'text-amber-600' },
  blue: { value: 'text-slate-700', note: 'text-blue-600' },
  red: { value: 'text-slate-700', note: 'text-red-500' },
};

const vehicleStateStyles = {
  selected: 'bg-emerald-50 text-emerald-700',
  available: 'bg-slate-100 text-slate-500',
  conflict: 'bg-rose-50 text-rose-500',
};

export default function VehicleAllocation() {
  const [selectedRequest, setSelectedRequest] = useState(requests[0]);
  const [selectedVehicle, setSelectedVehicle] = useState(vehicles[0]);
  const [search, setSearch] = useState('');
  const [storeFilter, setStoreFilter] = useState('All stores');
  const [typeFilter, setTypeFilter] = useState('Vehicle type');
  const [confirmed, setConfirmed] = useState(false);

  const filteredRequests = requests.filter((request) =>
    `${request.id} ${request.route}`.toLowerCase().includes(search.toLowerCase()),
  );
  const filteredVehicles = useMemo(() => vehicles.filter((vehicle) => {
    const matchesStore = storeFilter === 'All stores' || vehicle.store === storeFilter;
    const matchesType = typeFilter === 'Vehicle type' || vehicle.type.startsWith(typeFilter);
    return matchesStore && matchesType;
  }), [storeFilter, typeFilter]);

  return (
    <div>
      <div className="flex items-start justify-between gap-5">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-500">Operations / Vehicle Allocation</p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">Vehicle allocation</h1>
          <p className="mt-1 text-sm text-slate-500">Match each booking with an available vehicle and driver.</p>
        </div>
        <button type="button" className="shrink-0 rounded-lg bg-cyan-950 px-5 py-3 text-sm font-bold text-white shadow-md transition hover:bg-cyan-800">
          + Add vehicle
        </button>
      </div>

      <section className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4" aria-label="Vehicle allocation summary">
        {summaryCards.map(({ label, value, note, tone }) => (
          <article key={label} className="rounded-lg border border-slate-200 bg-white px-3 py-3 shadow-sm">
            <p className="text-[11px] uppercase tracking-wide text-slate-500">{label}</p>
            <div className="mt-1 flex items-baseline gap-4">
              <p className={`text-3xl font-bold ${toneStyles[tone].value}`}>{value}</p>
              <p className={`text-[11px] font-semibold ${toneStyles[tone].note}`}>{note}</p>
            </div>
          </article>
        ))}
      </section>

      <section className="mt-5 grid gap-6 lg:grid-cols-[212px_minmax(0,1fr)]">
        <aside className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-sm">
          <div className="border-b border-slate-100 pb-3">
            <h2 className="text-sm font-bold text-slate-800">Bookings to allocate</h2>
            <p className="mt-1 text-[10px] text-slate-400">3 requests need a vehicle</p>
          </div>
          <label className="relative mt-3 block">
            <span className="sr-only">Search requests</span>
            <span className="pointer-events-none absolute left-2.5 top-2 text-xs text-slate-400">⌕</span>
            <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search requests" className="w-full rounded-md border border-slate-200 bg-slate-50 py-2 pl-7 pr-2 text-[10px] outline-none focus:border-cyan-600 focus:bg-white" />
          </label>
          <div className="mt-3 space-y-2">
            {filteredRequests.map((request) => (
              <button type="button" key={request.id} onClick={() => { setSelectedRequest(request); setConfirmed(false); }} className={`w-full rounded-lg border p-2.5 text-left transition ${selectedRequest.id === request.id ? 'border-emerald-400 bg-emerald-50' : 'border-slate-200 hover:border-cyan-300'}`}>
                <div className="flex items-center justify-between gap-2">
                  <strong className="text-[10px] text-slate-800">{request.id}</strong>
                  <span className={`rounded-full px-2 py-0.5 text-[9px] font-semibold ${request.state === 'Selected' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}`}>{selectedRequest.id === request.id ? 'Selected' : request.state}</span>
                </div>
                <p className="mt-1 text-[11px] font-bold text-slate-700">{request.route}</p>
                <p className="mt-1 text-[9px] text-slate-500">{request.time} · {request.detail}</p>
                <p className="mt-1 text-[9px] text-slate-400">Pickup: {request.store}</p>
              </button>
            ))}
          </div>
          <div className="mt-3 rounded-lg border border-amber-200 bg-amber-50 p-2.5 text-[9px]">
            <p className="font-bold text-slate-700">Selected request {selectedRequest.id}</p>
            <p className="mt-1 text-slate-500">Needs a vehicle with 2 seats and cargo space.</p>
            <p className="mt-1 font-semibold text-emerald-700">No schedule conflict found.</p>
          </div>
        </aside>

        <section className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-sm">
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-3">
            <div>
              <h2 className="text-sm font-bold text-slate-800">Available vehicles</h2>
              <p className="mt-1 text-[10px] text-slate-400">Filter by store, capacity or vehicle type</p>
            </div>
            <div className="flex gap-2">
              <select value={storeFilter} onChange={(event) => setStoreFilter(event.target.value)} className="rounded-md border border-slate-200 bg-white px-2 py-1.5 text-[10px] text-slate-600">
                <option>All stores</option>
                <option>Colombo Central</option>
                <option>Galle Store</option>
                <option>Kandy Branch</option>
              </select>
              <select value={typeFilter} onChange={(event) => setTypeFilter(event.target.value)} className="rounded-md border border-slate-200 bg-white px-2 py-1.5 text-[10px] text-slate-600">
                <option>Vehicle type</option>
                <option>Van</option>
                <option>Car</option>
              </select>
            </div>
          </div>

          <div className="mt-3 space-y-2">
            {filteredVehicles.map((vehicle) => (
              <button type="button" key={vehicle.id} onClick={() => { if (vehicle.tone !== 'conflict') { setSelectedVehicle(vehicle); setConfirmed(false); } }} className={`grid w-full grid-cols-[30px_minmax(130px,1.3fr)_minmax(105px,1fr)_minmax(105px,1fr)_auto] items-center gap-3 rounded-lg border p-2.5 text-left transition ${selectedVehicle.id === vehicle.id ? 'border-emerald-300 bg-emerald-50' : 'border-slate-200 hover:border-cyan-300'} ${vehicle.tone === 'conflict' ? 'cursor-not-allowed' : ''}`}>
                <span className={`flex h-7 w-7 items-center justify-center rounded-md text-sm ${vehicle.tone === 'selected' ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-400'}`}>▣</span>
                <span><strong className="block text-[10px] text-slate-800">{vehicle.id}</strong><small className="mt-1 block text-[9px] text-slate-500">{vehicle.type}</small><small className={`mt-1 block text-[9px] ${vehicle.tone === 'conflict' ? 'text-rose-500' : 'text-slate-500'}`}>{vehicle.availability}</small></span>
                <span><small className="block text-[8px] uppercase tracking-wide text-slate-400">Store</small><strong className="mt-1 block text-[9px] text-slate-700">{vehicle.store}</strong></span>
                <span><small className="block text-[8px] uppercase tracking-wide text-slate-400">Driver</small><strong className="mt-1 block text-[9px] text-slate-700">{vehicle.driver}</strong></span>
                <span className={`rounded-full px-2 py-1 text-[9px] font-semibold ${vehicleStateStyles[vehicle.tone]}`}>● {selectedVehicle.id === vehicle.id ? 'Selected' : vehicle.state}</span>
              </button>
            ))}
          </div>

          <div className="mt-8 flex items-center justify-between rounded-lg bg-cyan-950 px-4 py-3 text-white">
            <div>
              <p className="text-[9px] uppercase tracking-wide text-emerald-300">Assignment preview</p>
              <p className="mt-1 text-[10px] font-bold">{selectedRequest.id} → {selectedVehicle.id} → {selectedVehicle.driver}</p>
            </div>
            <button type="button" onClick={() => setConfirmed(true)} className="text-[10px] font-bold hover:text-emerald-200">
              {confirmed ? 'Assignment confirmed' : 'Confirm assignment'}
            </button>
          </div>
        </section>
      </section>
    </div>
  );
}
