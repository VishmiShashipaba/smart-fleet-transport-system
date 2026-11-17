import { useMemo, useState } from 'react';

const summaryCards = [
  { label: 'Available', value: '09', note: 'Ready to assign', tone: 'green' },
  { label: 'On a trip', value: '05', note: 'Currently travelling', tone: 'amber' },
  { label: 'In maintenance', value: '02', note: 'Unavailable today', tone: 'blue' },
  { label: 'Unallocated', value: '03', note: 'Bookings to resolve', tone: 'red' },
];

const requests = [
  { id: 'BK-1045', route: 'Colombo → Galle', time: '11:30 AM', detail: 'Truck / 8 supply boxes', store: 'Colombo Central', seatsRequired: 2, cargoRequiredKg: 100, state: 'Selected' },
  { id: 'BK-1047', route: 'Galle → Colombo', time: '09:15 AM', detail: 'Truck / 8 supply boxes', store: 'Colombo Central', seatsRequired: 2, cargoRequiredKg: 100, state: 'Pending' },
  { id: 'BK-1042', route: 'Colombo → Kandy', time: '03:00 PM', detail: 'Van / 5 people', store: 'Colombo Central', seatsRequired: 5, cargoRequiredKg: 0, state: 'Pending' },
];

const vehicles = [
  { id: 'WP CAB 4821', vehicleType: 'Van', type: 'Van · 8 seats · 450 kg', store: 'Colombo Central', driver: 'S. Kumara', availability: 'Next free 12:00 PM', seats: 8, capacityKg: 450, state: 'Available', tone: 'available' },
  { id: 'WP CAB 1820', vehicleType: 'Van', type: 'Van · 8 seats · 400 kg', store: 'Colombo Central', driver: 'H. Lakmal', availability: 'Free all day', seats: 8, capacityKg: 400, state: 'Available', tone: 'available' },
  { id: 'WP CBF 5602', vehicleType: 'Van', type: 'Van · 6 seats · 350 kg', store: 'Galle Store', driver: 'P. Nimal', availability: 'Free at 01:00 PM', seats: 6, capacityKg: 350, state: 'Available', tone: 'available' },
  { id: 'WP KX 6829', vehicleType: 'Car', type: 'Car · 4 seats · 180 kg', store: 'Kandy Branch', driver: 'Not assigned', availability: 'Schedule overlap', seats: 4, capacityKg: 180, state: 'Conflict', tone: 'conflict' },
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
  const [selectedVehicle, setSelectedVehicle] = useState(null);
  const [vehicleList, setVehicleList] = useState(vehicles);
  const [search, setSearch] = useState('');
  const [vehicleSearch, setVehicleSearch] = useState('');
  const [storeFilter, setStoreFilter] = useState('All stores');
  const [typeFilter, setTypeFilter] = useState('Vehicle type');
  const [allocations, setAllocations] = useState({});
  const [notice, setNotice] = useState(null);
  const [showDetails, setShowDetails] = useState(false);
  const [showAddVehicle, setShowAddVehicle] = useState(false);
  const [newVehicle, setNewVehicle] = useState({ id: '', type: 'Van', store: 'Colombo Central', driver: '', seats: '', capacityKg: '' });

  const filteredRequests = requests.filter((request) =>
    `${request.id} ${request.route}`.toLowerCase().includes(search.toLowerCase()),
  );
  const filteredVehicles = useMemo(() => vehicleList.filter((vehicle) => {
    const matchesStore = storeFilter === 'All stores' || vehicle.store === storeFilter;
    const matchesType = typeFilter === 'Vehicle type' || vehicle.vehicleType === typeFilter;
    const matchesSearch = `${vehicle.id} ${vehicle.type} ${vehicle.driver}`.toLowerCase().includes(vehicleSearch.toLowerCase());
    return matchesStore && matchesType && matchesSearch;
  }), [storeFilter, typeFilter, vehicleSearch, vehicleList]);
  const currentAllocation = allocations[selectedRequest.id];
  const vehicleIsAllocated = (vehicleId) => Object.values(allocations).some((allocation) => allocation.vehicleId === vehicleId && allocation.requestId !== selectedRequest.id);
  const allocatedVehicleIds = new Set(Object.values(allocations).map((allocation) => allocation.vehicleId));
  const summaryCards = [
    { label: 'Total vehicles', value: vehicleList.length, note: 'Fleet vehicles', tone: 'green' },
    { label: 'Available', value: vehicleList.filter((vehicle) => vehicle.tone !== 'conflict' && !allocatedVehicleIds.has(vehicle.id)).length, note: 'Ready to assign', tone: 'green' },
    { label: 'Allocated', value: allocatedVehicleIds.size, note: 'Assigned locally', tone: 'amber' },
    { label: 'Unavailable', value: vehicleList.filter((vehicle) => vehicle.tone === 'conflict').length, note: 'Unavailable today', tone: 'red' },
  ];

  const getValidationError = (request, vehicle) => {
    if (!vehicle) return 'Select an available vehicle before confirming.';
    if (vehicle.tone === 'conflict' || vehicleIsAllocated(vehicle.id)) return `${vehicle.id} is not available for this request.`;
    if (vehicle.seats < request.seatsRequired) return `${vehicle.id} has ${vehicle.seats} seats, but this request needs ${request.seatsRequired}.`;
    if (vehicle.capacityKg < request.cargoRequiredKg) return `${vehicle.id} supports ${vehicle.capacityKg} kg, but this request needs ${request.cargoRequiredKg} kg.`;
    return '';
  };

  const selectRequest = (request) => {
    setSelectedRequest(request);
    setSelectedVehicle(vehicleList.find((vehicle) => vehicle.id === allocations[request.id]?.vehicleId) || null);
    setNotice(null);
    setShowDetails(false);
  };

  const selectVehicle = (vehicle) => {
    const validationError = getValidationError(selectedRequest, vehicle);
    if (validationError) {
      setNotice({ type: 'error', text: validationError });
      return;
    }
    setSelectedVehicle(vehicle);
    setNotice(null);
    setShowDetails(false);
  };

  const confirmAllocation = () => {
    const validationError = getValidationError(selectedRequest, selectedVehicle);
    if (validationError) {
      setNotice({ type: 'error', text: validationError });
      return;
    }
    setAllocations((current) => ({
      ...current,
      [selectedRequest.id]: { requestId: selectedRequest.id, vehicleId: selectedVehicle.id, allocatedAt: new Date().toLocaleString() },
    }));
    setNotice({ type: 'success', text: 'Allocation applied locally. No backend allocation endpoint exists, so it was not saved to the server.' });
    setShowDetails(true);
  };

  const cancelAllocation = () => {
    if (!currentAllocation) return;
    setAllocations((current) => {
      const next = { ...current };
      delete next[selectedRequest.id];
      return next;
    });
    setSelectedVehicle(null);
    setNotice({ type: 'success', text: 'Local allocation cancelled. The server was not changed.' });
    setShowDetails(false);
  };

  const addVehicle = (event) => {
    event.preventDefault();
    const id = newVehicle.id.trim();
    const seats = Number(newVehicle.seats);
    const capacityKg = Number(newVehicle.capacityKg);
    if (!id || !newVehicle.driver.trim() || !Number.isInteger(seats) || seats <= 0 || !Number.isFinite(capacityKg) || capacityKg <= 0) {
      setNotice({ type: 'error', text: 'Vehicle ID, driver, positive seat count, and positive capacity are required.' });
      return;
    }
    if (vehicleList.some((vehicle) => vehicle.id.toLowerCase() === id.toLowerCase())) {
      setNotice({ type: 'error', text: `Vehicle ${id} already exists.` });
      return;
    }
    const vehicle = {
      id,
      vehicleType: newVehicle.type,
      type: `${newVehicle.type} · ${seats} seats · ${capacityKg} kg`,
      store: newVehicle.store,
      driver: newVehicle.driver.trim(),
      availability: 'Free all day',
      seats,
      capacityKg,
      state: 'Available',
      tone: 'available',
    };
    setVehicleList((current) => [...current, vehicle]);
    setSelectedVehicle(vehicle);
    setNewVehicle({ id: '', type: 'Van', store: 'Colombo Central', driver: '', seats: '', capacityKg: '' });
    setShowAddVehicle(false);
    setNotice({ type: 'success', text: `Vehicle ${id} was added locally. No backend vehicle endpoint exists, so it was not saved to the server.` });
  };

  return (
    <div>
      <div className="flex items-start justify-between gap-5">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-500">Operations / Vehicle Allocation</p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">Vehicle allocation</h1>
          <p className="mt-1 text-sm text-slate-500">Match each booking with an available vehicle and driver.</p>
        </div>
        <button type="button" onClick={() => { setShowAddVehicle((visible) => !visible); setNotice(null); }} className="shrink-0 rounded-lg bg-cyan-950 px-5 py-3 text-sm font-bold text-white shadow-md transition hover:bg-cyan-800">
          {showAddVehicle ? 'Close form' : '+ Add vehicle'}
        </button>
      </div>

      {showAddVehicle && (
        <form onSubmit={addVehicle} className="mt-5 grid gap-3 rounded-lg border border-slate-200 bg-white p-4 shadow-sm sm:grid-cols-2 lg:grid-cols-4">
          <label className="text-xs font-semibold text-slate-600">Vehicle ID<input required value={newVehicle.id} onChange={(event) => setNewVehicle({ ...newVehicle, id: event.target.value })} placeholder="WP CAB 9001" className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm font-normal" /></label>
          <label className="text-xs font-semibold text-slate-600">Vehicle type<select value={newVehicle.type} onChange={(event) => setNewVehicle({ ...newVehicle, type: event.target.value })} className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm font-normal"><option>Van</option><option>Truck</option><option>Car</option><option>Pickup</option></select></label>
          <label className="text-xs font-semibold text-slate-600">Store<select value={newVehicle.store} onChange={(event) => setNewVehicle({ ...newVehicle, store: event.target.value })} className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm font-normal"><option>Colombo Central</option><option>Kandy Branch</option><option>Galle Store</option></select></label>
          <label className="text-xs font-semibold text-slate-600">Driver<input required value={newVehicle.driver} onChange={(event) => setNewVehicle({ ...newVehicle, driver: event.target.value })} placeholder="Driver name" className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm font-normal" /></label>
          <label className="text-xs font-semibold text-slate-600">Seats<input required type="number" min="1" value={newVehicle.seats} onChange={(event) => setNewVehicle({ ...newVehicle, seats: event.target.value })} placeholder="8" className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm font-normal" /></label>
          <label className="text-xs font-semibold text-slate-600">Capacity (kg)<input required type="number" min="1" value={newVehicle.capacityKg} onChange={(event) => setNewVehicle({ ...newVehicle, capacityKg: event.target.value })} placeholder="450" className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm font-normal" /></label>
          <button type="submit" className="rounded-md bg-cyan-950 px-3 py-2 text-sm font-bold text-white sm:col-span-2 lg:col-span-2">Add vehicle</button>
        </form>
      )}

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
              <button type="button" key={request.id} onClick={() => selectRequest(request)} className={`w-full rounded-lg border p-2.5 text-left transition ${selectedRequest.id === request.id ? 'border-emerald-400 bg-emerald-50' : 'border-slate-200 hover:border-cyan-300'}`}>
                <div className="flex items-center justify-between gap-2">
                  <strong className="text-[10px] text-slate-800">{request.id}</strong>
                  <span className={`rounded-full px-2 py-0.5 text-[9px] font-semibold ${currentAllocation && selectedRequest.id === request.id ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}`}>{currentAllocation && selectedRequest.id === request.id ? 'Allocated' : request.state}</span>
                </div>
                <p className="mt-1 text-[11px] font-bold text-slate-700">{request.route}</p>
                <p className="mt-1 text-[9px] text-slate-500">{request.time} · {request.detail}</p>
                <p className="mt-1 text-[9px] text-slate-400">Pickup: {request.store}</p>
              </button>
            ))}
          </div>
          <div className="mt-3 rounded-lg border border-amber-200 bg-amber-50 p-2.5 text-[9px]">
            <p className="font-bold text-slate-700">Selected request {selectedRequest.id}</p>
            <p className="mt-1 text-slate-500">Needs {selectedRequest.seatsRequired} seats and {selectedRequest.cargoRequiredKg} kg cargo space.</p>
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
              <div className="relative">
                <input value={vehicleSearch} onChange={(event) => setVehicleSearch(event.target.value)} placeholder="Search vehicles" aria-label="Search vehicles" className="w-28 rounded-md border border-slate-200 px-2 py-1.5 pr-6 text-[10px] outline-none focus:border-cyan-600" />
                {vehicleSearch && <button type="button" onClick={() => setVehicleSearch('')} aria-label="Clear vehicle search" className="absolute right-1.5 top-1/2 -translate-y-1/2 text-xs text-slate-400 hover:text-slate-700">×</button>}
              </div>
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
                <option>Truck</option>
                <option>Pickup</option>
              </select>
            </div>
          </div>

          <div className="mt-3 space-y-2">
            {filteredVehicles.length === 0 && <div className="rounded-lg border border-dashed border-slate-300 bg-slate-50 p-6 text-center text-xs text-slate-500">No vehicles match the current search or filters. Clear the search or change the filters to view vehicles.</div>}
            {filteredVehicles.map((vehicle) => {
              const isAllocated = vehicleIsAllocated(vehicle.id);
              const validationError = getValidationError(selectedRequest, vehicle);
              return (
              <button type="button" key={vehicle.id} onClick={() => selectVehicle(vehicle)} aria-disabled={Boolean(validationError)} className={`grid w-full grid-cols-[30px_minmax(130px,1.3fr)_minmax(105px,1fr)_minmax(105px,1fr)_auto] items-center gap-3 rounded-lg border p-2.5 text-left transition ${selectedVehicle?.id === vehicle.id ? 'border-emerald-300 bg-emerald-50' : 'border-slate-200 hover:border-cyan-300'} ${validationError ? 'cursor-not-allowed opacity-75' : ''}`}>
                <span className={`flex h-7 w-7 items-center justify-center rounded-md text-sm ${vehicle.tone === 'selected' ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-400'}`}>▣</span>
                <span><strong className="block text-[10px] text-slate-800">{vehicle.id}</strong><small className="mt-1 block text-[9px] text-slate-500">{vehicle.type}</small><small className={`mt-1 block text-[9px] ${vehicle.tone === 'conflict' ? 'text-rose-500' : 'text-slate-500'}`}>{vehicle.availability}</small></span>
                <span><small className="block text-[8px] uppercase tracking-wide text-slate-400">Store</small><strong className="mt-1 block text-[9px] text-slate-700">{vehicle.store}</strong></span>
                <span><small className="block text-[8px] uppercase tracking-wide text-slate-400">Driver</small><strong className="mt-1 block text-[9px] text-slate-700">{vehicle.driver}</strong></span>
                <span className={`rounded-full px-2 py-1 text-[9px] font-semibold ${vehicleStateStyles[isAllocated ? 'conflict' : vehicle.tone]}`}>● {selectedVehicle?.id === vehicle.id ? 'Selected' : isAllocated ? 'Allocated' : vehicle.state}</span>
              </button>
              );
            })}
          </div>

          {notice && <p role="status" className={`mt-3 rounded-md px-3 py-2 text-[10px] font-semibold ${notice.type === 'error' ? 'bg-rose-50 text-rose-600' : 'bg-amber-50 text-amber-700'}`}>{notice.text}</p>}
          <div className="mt-8 flex items-center justify-between rounded-lg bg-cyan-950 px-4 py-3 text-white">
            <div>
              <p className="text-[9px] uppercase tracking-wide text-emerald-300">Assignment preview</p>
              <p className="mt-1 text-[10px] font-bold">{selectedRequest.id} → {selectedVehicle ? `${selectedVehicle.id} → ${selectedVehicle.driver}` : 'Select a vehicle'}</p>
            </div>
            <div className="flex items-center gap-3">
              {currentAllocation && <button type="button" onClick={() => setShowDetails((visible) => !visible)} className="text-[10px] font-bold hover:text-emerald-200">{showDetails ? 'Hide details' : 'View details'}</button>}
              <button type="button" disabled={!currentAllocation && (!selectedVehicle || Boolean(getValidationError(selectedRequest, selectedVehicle)))} onClick={currentAllocation ? cancelAllocation : confirmAllocation} className="text-[10px] font-bold hover:text-emerald-200 disabled:cursor-not-allowed disabled:opacity-50">{currentAllocation ? 'Cancel allocation' : 'Confirm assignment'}</button>
            </div>
          </div>
          {showDetails && currentAllocation && <div className="mt-3 rounded-lg border border-slate-200 bg-slate-50 p-3 text-[10px] text-slate-600"><p className="font-bold text-slate-800">Allocation details</p><p className="mt-1">Booking: {selectedRequest.id}</p><p className="mt-1">Vehicle: {selectedVehicle.id}</p><p className="mt-1">Driver: {selectedVehicle.driver}</p><p className="mt-1">Applied: {currentAllocation.allocatedAt}</p><p className="mt-2 text-amber-700">This is local UI state because no backend allocation API is available.</p></div>}
        </section>
      </section>
    </div>
  );
}
