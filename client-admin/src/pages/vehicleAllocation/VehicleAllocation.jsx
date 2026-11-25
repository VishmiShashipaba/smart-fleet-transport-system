import { useMemo, useState, useEffect } from 'react';

const API = import.meta.env.VITE_API_URL || "http://localhost:5000/api";
const inputStyle = 'w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none transition focus:border-cyan-700 focus:ring-2 focus:ring-cyan-100';
const toneStyles = { green: { icon: 'bg-emerald-50 text-emerald-600', note: 'text-emerald-600' }, amber: { icon: 'bg-amber-50 text-amber-600', note: 'text-amber-600' }, blue: { icon: 'bg-blue-50 text-blue-600', note: 'text-blue-600' }, red: { icon: 'bg-rose-50 text-rose-600', note: 'text-rose-600' } };
const vehicleStateStyles = { selected: 'bg-emerald-50 text-emerald-700 border-emerald-100', available: 'bg-slate-100 text-slate-600 border-slate-200', conflict: 'bg-rose-50 text-rose-600 border-rose-100' };

export default function VehicleAllocation() {
  const [requests, setRequests] = useState([]);
  const [vehicleList, setVehicleList] = useState([]);
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [selectedVehicle, setSelectedVehicle] = useState(null);
  const [search, setSearch] = useState('');
  const [vehicleSearch, setVehicleSearch] = useState('');
  const [storeFilter, setStoreFilter] = useState('All stores');
  const [typeFilter, setTypeFilter] = useState('Vehicle type');
  const [allocations, setAllocations] = useState({});
  const [notice, setNotice] = useState(null);
  const [showDetails, setShowDetails] = useState(false);
  const [showAddVehicle, setShowAddVehicle] = useState(false);
  const [loading, setLoading] = useState(true);
  const [newVehicle, setNewVehicle] = useState({ id: '', type: 'Van', store: 'Colombo Central', driver: '', seats: '', capacityKg: '' });

  // ✅ Backend eken load karanawa!
  const loadAll = async () => {
    try {
      const [bRes, vRes, aRes] = await Promise.all([fetch(`${API}/bookings`), fetch(`${API}/vehicles`), fetch(`${API}/allocations`)]);
      const bJ = await bRes.json(); const vJ = await vRes.json(); const aJ = await aRes.json();
      const bookings = (bJ.data || bJ || []).map(x => ({ id: x._id || x.id, _id: x._id || x.id, bookingId: x.bookingId || x.id, route: x.route || `${x.from || ''} → ${x.to || ''}`, time: x.time || '', detail: x.detail || `${x.vehicleType || 'Van'} · ${x.items || ''}`, store: x.store || x.storeName || 'Colombo Central', seatsRequired: Number(x.seatsRequired ?? x.seats ?? 1), cargoRequiredKg: Number(x.cargoRequiredKg ?? x.weight ?? 0), state: x.status || 'Pending' }));
      const vehicles = (vJ.data || vJ || []).map(x => ({ id: x.registration || x._id, _id: x._id, registration: x.registration, type: `${x.type || 'Van'} · ${x.seats || 8} seats · ${x.capacityKg || x.capacity || 0} kg`, rawType: x.type || 'Van', store: x.store || x.storeName || '', driver: x.driver || 'Not assigned', availability: x.status === 'Available' ? 'Free all day' : x.status || 'Free all day', seats: Number(x.seats || 8), capacityKg: Number(x.capacityKg || parseInt(x.capacity) || 0), state: x.status || 'Available', tone: x.status === 'Available' ? 'available' : 'conflict' }));
      const allocs = {};
      (aJ.data || aJ || []).forEach(a => { allocs[a.requestId] = { _id: a._id, requestId: a.requestId, vehicleId: a.vehicleId, allocatedAt: a.allocatedAt || a.createdAt }; });
      setRequests(bookings); setVehicleList(vehicles); setAllocations(allocs);
      if (bookings[0] && !selectedRequest) { setSelectedRequest(bookings[0]); const v = vehicles.find(v => v.id === allocs[bookings[0].id]?.vehicleId) || vehicles[0]; setSelectedVehicle(v || null); }
    } catch { setNotice({ type: 'error', text: 'Failed to load - Backend running da? /bookings, /vehicles, /allocations check karanna' }); }
    finally { setLoading(false); }
  };
  useEffect(() => { loadAll(); }, []);

  const summaryCards = useMemo(() => {
    const avail = vehicleList.filter(v => v.tone === 'available').length;
    const onTrip = vehicleList.filter(v => v.state === 'On Trip').length;
    const maint = vehicleList.filter(v => v.state === 'Maintenance').length;
    const unalloc = requests.filter(r => !allocations[r.id]).length;
    return [
      { label: 'Available', value: String(avail).padStart(2,'0'), note: 'Ready to assign', tone: 'green', icon: '✓' },
      { label: 'On a trip', value: String(onTrip).padStart(2,'0'), note: 'Currently travelling', tone: 'amber', icon: '↗' },
      { label: 'In maintenance', value: String(maint).padStart(2,'0'), note: 'Unavailable today', tone: 'blue', icon: '⚙' },
      { label: 'Unallocated', value: String(unalloc).padStart(2,'0'), note: 'Bookings to resolve', tone: 'red', icon: '!' },
    ];
  }, [vehicleList, requests, allocations]);

  const filteredRequests = requests.filter((r) => `${r.id} ${r.route}`.toLowerCase().includes(search.toLowerCase()));
  const filteredVehicles = useMemo(() => vehicleList.filter((v) => {
    const matchesStore = storeFilter === 'All stores' || v.store === storeFilter;
    const matchesType = typeFilter === 'Vehicle type' || v.rawType === typeFilter || v.type.startsWith(typeFilter);
    const matchesSearch = `${v.id} ${v.type} ${v.driver}`.toLowerCase().includes(vehicleSearch.toLowerCase());
    return matchesStore && matchesType && matchesSearch;
  }), [storeFilter, typeFilter, vehicleSearch, vehicleList]);

  const currentAllocation = selectedRequest ? allocations[selectedRequest.id] : null;
  const vehicleIsAllocated = (vehicleId) => Object.values(allocations).some(a => a.vehicleId === vehicleId && a.requestId !== selectedRequest?.id);
  const getValidationError = (request, vehicle) => {
    if (!request) return 'No booking selected.';
    if (!vehicle) return 'Please select a vehicle before confirming.';
    if (vehicle.tone === 'conflict' || vehicleIsAllocated(vehicle.id)) return `${vehicle.id} is not available for this request.`;
    if (vehicle.seats < request.seatsRequired) return `${vehicle.id} has ${vehicle.seats} seats, but this request needs ${request.seatsRequired}.`;
    if (vehicle.capacityKg < request.cargoRequiredKg) return `${vehicle.id} supports ${vehicle.capacityKg} kg, but this request needs ${request.cargoRequiredKg} kg.`;
    return '';
  };
  const selectRequest = (request) => {
    setSelectedRequest(request);
    const allocatedVehicle = vehicleList.find(v => v.id === allocations[request.id]?.vehicleId);
    setSelectedVehicle(allocatedVehicle || vehicleList[0] || null); setNotice(null); setShowDetails(false);
  };
  const selectVehicle = (vehicle) => {
    const err = getValidationError(selectedRequest, vehicle);
    if (err) { setNotice({ type: 'error', text: err }); return; }
    setSelectedVehicle(vehicle); setNotice(null); setShowDetails(false);
  };

  // ✅ MongoDB ekata SAVE karanawa!
  const confirmAllocation = async () => {
    const err = getValidationError(selectedRequest, selectedVehicle);
    if (err) { setNotice({ type: 'error', text: err }); return; }
    try {
      const res = await fetch(`${API}/allocations`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ requestId: selectedRequest.id, bookingId: selectedRequest.id, vehicleId: selectedVehicle.id, driver: selectedVehicle.driver, allocatedAt: new Date().toLocaleString() }) });
      const j = await res.json(); if (!res.ok || !j.success) throw new Error(j.message || 'Save failed');
      setNotice({ type: 'success', text: '✅ Allocation saved to MongoDB!' }); setShowDetails(true); await loadAll();
    } catch (e) { setNotice({ type: 'error', text: '❌ ' + e.message }); }
  };
  const cancelAllocation = async () => {
    if (!currentAllocation) return;
    try {
      await fetch(`${API}/allocations/${currentAllocation._id || currentAllocation.requestId}`, { method: 'DELETE' });
      setNotice({ type: 'success', text: 'Allocation cancelled in MongoDB!' }); setShowDetails(false); await loadAll();
    } catch { setNotice({ type: 'error', text: 'Cancel failed' }); }
  };
  const addVehicle = async (event) => {
    event.preventDefault();
    const id = newVehicle.id.trim(); const seats = Number(newVehicle.seats); const capacityKg = Number(newVehicle.capacityKg);
    if (!id || !newVehicle.driver.trim() || !Number.isInteger(seats) || seats <= 0 || !Number.isFinite(capacityKg) || capacityKg <= 0) { setNotice({ type: 'error', text: 'Vehicle ID, driver, positive seat count, and positive capacity are required.' }); return; }
    if (vehicleList.some(v => v.id.toLowerCase() === id.toLowerCase())) { setNotice({ type: 'error', text: `Vehicle ${id} already exists.` }); return; }
    try {
      const res = await fetch(`${API}/vehicles`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ registration: id, type: newVehicle.type, seats, capacityKg, capacity: `${capacityKg} kg`, store: newVehicle.store, driver: newVehicle.driver.trim(), status: 'Available' }) });
      const j = await res.json(); if (!res.ok || !j.success) throw new Error(j.message || 'Save failed');
      setNewVehicle({ id: '', type: 'Van', store: 'Colombo Central', driver: '', seats: '', capacityKg: '' }); setShowAddVehicle(false);
      setNotice({ type: 'success', text: `✅ Vehicle ${id} saved to MongoDB!` }); await loadAll();
    } catch (e) { setNotice({ type: 'error', text: '❌ ' + e.message }); }
  };

  if (loading) return <div className="p-8 text-sm text-center text-slate-500">Loading allocations from MongoDB...</div>;
  if (!selectedRequest) return <div className="p-8 text-sm text-center text-slate-500">No bookings found. Booking ekak add karanna, ethakota meke penawa.</div>;

  return (
    <div className="pb-6 space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div><p className="text-xs font-semibold tracking-wider uppercase text-slate-500">Operations / Vehicle Allocation</p><h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">Vehicle Allocation</h1><p className="mt-1 text-sm text-slate-500">Assign suitable vehicles and drivers to booking requests.</p></div>
        <button type="button" onClick={() => { setShowAddVehicle(v => !v); setNotice(null); }} className="inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-white transition rounded-lg shadow-sm bg-cyan-950 hover:bg-cyan-800"><span className="text-lg leading-none">{showAddVehicle ? '−' : '+'}</span>{showAddVehicle ? 'Close Form' : 'Add Vehicle'}</button>
      </div>
      {showAddVehicle && (
        <form onSubmit={addVehicle} className="p-5 bg-white border shadow-sm rounded-xl border-slate-200">
          <div className="mb-5"><h2 className="text-base font-bold text-slate-800">Add New Vehicle</h2><p className="mt-1 text-sm text-slate-500">Enter the vehicle information below.</p></div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <label className="text-sm font-medium text-slate-700">Vehicle ID<input required value={newVehicle.id} onChange={e => setNewVehicle({ ...newVehicle, id: e.target.value })} placeholder="WP CAB 9001" className={`mt-1.5 ${inputStyle}`} /></label>
            <label className="text-sm font-medium text-slate-700">Vehicle Type<select value={newVehicle.type} onChange={e => setNewVehicle({ ...newVehicle, type: e.target.value })} className={`mt-1.5 ${inputStyle}`}><option>Van</option><option>Truck</option><option>Car</option><option>Pickup</option></select></label>
            <label className="text-sm font-medium text-slate-700">Store<select value={newVehicle.store} onChange={e => setNewVehicle({ ...newVehicle, store: e.target.value })} className={`mt-1.5 ${inputStyle}`}><option>Colombo Central</option><option>Kandy Branch</option><option>Galle Store</option></select></label>
            <label className="text-sm font-medium text-slate-700">Driver<input required value={newVehicle.driver} onChange={e => setNewVehicle({ ...newVehicle, driver: e.target.value })} placeholder="Driver name" className={`mt-1.5 ${inputStyle}`} /></label>
            <label className="text-sm font-medium text-slate-700">Number of Seats<input required type="number" min="1" value={newVehicle.seats} onChange={e => setNewVehicle({ ...newVehicle, seats: e.target.value })} placeholder="8" className={`mt-1.5 ${inputStyle}`} /></label>
            <label className="text-sm font-medium text-slate-700">Cargo Capacity (kg)<input required type="number" min="1" value={newVehicle.capacityKg} onChange={e => setNewVehicle({ ...newVehicle, capacityKg: e.target.value })} placeholder="450" className={`mt-1.5 ${inputStyle}`} /></label>
          </div>
          <div className="flex justify-end mt-5"><button type="submit" className="rounded-lg bg-cyan-950 px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-cyan-800">Add Vehicle</button></div>
        </form>
      )}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4" aria-label="Vehicle allocation summary">
        {summaryCards.map(({ label, value, note, tone, icon }) => (<article key={label} className="p-4 transition bg-white border shadow-sm rounded-xl border-slate-200 hover:shadow-md"><div className="flex items-center justify-between"><p className="text-sm font-medium text-slate-500">{label}</p><span className={`flex h-9 w-9 items-center justify-center rounded-lg text-base font-bold ${toneStyles[tone].icon}`}>{icon}</span></div><div className="flex items-end justify-between gap-2 mt-3"><p className="text-3xl font-bold text-slate-800">{value}</p><p className={`text-xs font-medium ${toneStyles[tone].note}`}>{note}</p></div></article>))}
      </section>
      <section className="grid items-start gap-5 xl:grid-cols-[280px_minmax(0,1fr)]">
        <aside className="p-4 bg-white border shadow-sm rounded-xl border-slate-200">
          <div className="pb-4 border-b border-slate-100"><h2 className="text-base font-bold text-slate-800">Booking Requests</h2><p className="mt-1 text-xs text-slate-500">Select a booking to allocate a vehicle.</p></div>
          <label className="relative block mt-4"><span className="sr-only">Search booking requests</span><span className="pointer-events-none absolute left-3 top-2.5 text-sm text-slate-400">⌕</span><input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search booking..." className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2.5 pl-9 pr-3 text-sm outline-none transition focus:border-cyan-700 focus:bg-white" /></label>
          <div className="mt-4 space-y-3">
            {filteredRequests.map((request) => { const requestAllocation = allocations[request.id]; const isSelected = selectedRequest.id === request.id; return (<button type="button" key={request.id} onClick={() => selectRequest(request)} className={`w-full rounded-xl border p-3 text-left transition ${isSelected ? 'border-cyan-700 bg-cyan-50/70 ring-1 ring-cyan-700' : 'border-slate-200 hover:border-cyan-300 hover:bg-slate-50'}`}><div className="flex items-center justify-between gap-2"><span className="text-sm font-bold text-slate-800">{request.id}</span><span className={`rounded-full px-2 py-1 text-[10px] font-semibold ${requestAllocation ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}`}>{requestAllocation ? 'Allocated' : request.state}</span></div><p className="mt-2 text-sm font-semibold text-slate-700">{request.route}</p><p className="mt-2 text-xs text-slate-500">{request.time} · {request.detail}</p><p className="mt-2 text-xs text-slate-400">Pickup: {request.store}</p></button>); })}
            {filteredRequests.length === 0 && <p className="px-3 py-6 text-sm text-center rounded-lg bg-slate-50 text-slate-500">No booking requests found.</p>}
          </div>
          <div className="p-3 mt-4 border rounded-xl border-cyan-100 bg-cyan-50"><p className="text-xs font-bold text-cyan-950">Selected Request: {selectedRequest.id}</p><div className="mt-3 space-y-2 text-xs text-slate-600"><div className="flex justify-between gap-2"><span>Required Seats</span><strong>{selectedRequest.seatsRequired}</strong></div><div className="flex justify-between gap-2"><span>Cargo Capacity</span><strong>{selectedRequest.cargoRequiredKg} kg</strong></div></div><p className="mt-3 border-t border-cyan-100 pt-2 text-[11px] font-medium text-cyan-800">Vehicle capacity will be validated before assignment.</p></div>
        </aside>
        <section className="min-w-0 p-4 bg-white border shadow-sm rounded-xl border-slate-200 sm:p-5">
          <div className="flex flex-col justify-between gap-4 pb-4 border-b border-slate-100 lg:flex-row lg:items-center"><div><h2 className="text-base font-bold text-slate-800">Available Vehicles</h2><p className="mt-1 text-xs text-slate-500">Choose a suitable vehicle for the selected booking.</p></div><div className="grid grid-cols-1 gap-2 sm:grid-cols-3"><input value={vehicleSearch} onChange={e => setVehicleSearch(e.target.value)} placeholder="Search vehicles..." className="min-w-0 px-3 py-2 text-xs border rounded-lg outline-none border-slate-200 focus:border-cyan-700" /><select value={storeFilter} onChange={e => setStoreFilter(e.target.value)} className="px-3 py-2 text-xs bg-white border rounded-lg outline-none border-slate-200 text-slate-600 focus:border-cyan-700"><option>All stores</option><option>Colombo Central</option><option>Galle Store</option><option>Kandy Branch</option></select><select value={typeFilter} onChange={e => setTypeFilter(e.target.value)} className="px-3 py-2 text-xs bg-white border rounded-lg outline-none border-slate-200 text-slate-600 focus:border-cyan-700"><option>Vehicle type</option><option>Van</option><option>Truck</option><option>Car</option><option>Pickup</option></select></div></div>
          <div className="mt-4 space-y-3">
            {filteredVehicles.map((vehicle) => { const isAllocated = vehicleIsAllocated(vehicle.id); const validationError = getValidationError(selectedRequest, vehicle); const isSelected = selectedVehicle?.id === vehicle.id; const statusKey = isAllocated ? 'conflict' : vehicle.tone; return (<button type="button" key={vehicle.id} onClick={() => selectVehicle(vehicle)} className={`grid w-full gap-3 rounded-xl border p-3 text-left transition sm:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)_minmax(0,1fr)_auto] ${isSelected ? 'border-cyan-700 bg-cyan-50/60 ring-1 ring-cyan-700' : 'border-slate-200 hover:border-cyan-300 hover:bg-slate-50'} ${validationError ? 'opacity-80' : ''}`}><span className="flex items-center min-w-0 gap-3"><span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-lg ${isSelected ? 'bg-cyan-950 text-white' : 'bg-slate-100 text-slate-500'}`}>{vehicle.type.startsWith('Truck') ? '▰' : vehicle.type.startsWith('Car') ? '▱' : '▣'}</span><span className="min-w-0"><strong className="block text-sm font-bold text-slate-800">{vehicle.id}</strong><small className="block mt-1 text-xs text-slate-500">{vehicle.type}</small><small className={`mt-1 block text-xs ${vehicle.tone === 'conflict' ? 'text-rose-600' : 'text-slate-500'}`}>{vehicle.availability}</small></span></span><span><small className="block text-[10px] font-semibold uppercase tracking-wide text-slate-400">Store</small><strong className="block mt-1 text-xs font-semibold text-slate-700">{vehicle.store}</strong></span><span><small className="block text-[10px] font-semibold uppercase tracking-wide text-slate-400">Driver</small><strong className="block mt-1 text-xs font-semibold text-slate-700">{vehicle.driver}</strong></span><span className="flex items-center lg:justify-end"><span className={`inline-flex items-center gap-1 rounded-full border px-3 py-1.5 text-[10px] font-semibold ${vehicleStateStyles[statusKey]}`}><span>{isSelected ? '✓' : isAllocated ? '!' : '●'}</span>{isSelected ? 'Selected' : isAllocated ? 'Allocated' : vehicle.state}</span></span></button>); })}
            {filteredVehicles.length === 0 && (<div className="px-4 py-10 text-center border border-dashed rounded-xl border-slate-300 bg-slate-50"><p className="text-sm font-semibold text-slate-600">No vehicles found</p><p className="mt-1 text-xs text-slate-400">Try changing your search or filter options.</p></div>)}
          </div>
          {notice && (<div role="status" className={`mt-4 flex items-start gap-2 rounded-lg border px-4 py-3 text-xs font-medium ${notice.type === 'error' ? 'border-rose-200 bg-rose-50 text-rose-700' : 'border-emerald-200 bg-emerald-50 text-emerald-700'}`}><span className="font-bold">{notice.type === 'error' ? '!' : '✓'}</span><span>{notice.text}</span></div>)}
          <div className="p-4 mt-6 text-white rounded-xl bg-cyan-950 sm:p-5"><div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center"><div className="min-w-0"><p className="text-[10px] font-semibold uppercase tracking-wider text-cyan-300">Assignment Preview</p><p className="mt-2 text-sm font-bold break-words sm:text-base">{selectedRequest.id} → {selectedVehicle?.id || 'No vehicle'}</p><p className="mt-1 text-xs text-slate-300">Driver: {selectedVehicle?.driver || '-'}</p></div><div className="flex flex-wrap items-center gap-3">{currentAllocation && (<button type="button" onClick={() => setShowDetails(v => !v)} className="rounded-lg border border-cyan-700 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-cyan-900">{showDetails ? 'Hide Details' : 'View Details'}</button>)}<button type="button" onClick={currentAllocation ? cancelAllocation : confirmAllocation} className={`rounded-lg px-4 py-2.5 text-xs font-bold transition ${currentAllocation ? 'bg-rose-500 text-white hover:bg-rose-600' : 'bg-white text-cyan-950 hover:bg-cyan-50'}`}>{currentAllocation ? 'Cancel Allocation' : 'Confirm Assignment'}</button></div></div></div>
          {showDetails && currentAllocation && (<div className="p-4 mt-4 border rounded-xl border-slate-200 bg-slate-50"><h3 className="text-sm font-bold text-slate-800">Allocation Details</h3><div className="grid gap-3 mt-3 text-xs sm:grid-cols-2"><p className="text-slate-500">Booking:<strong className="ml-2 text-slate-800">{selectedRequest.id}</strong></p><p className="text-slate-500">Vehicle:<strong className="ml-2 text-slate-800">{selectedVehicle?.id}</strong></p><p className="text-slate-500">Driver:<strong className="ml-2 text-slate-800">{selectedVehicle?.driver}</strong></p><p className="text-slate-500">Applied:<strong className="ml-2 text-slate-800">{currentAllocation.allocatedAt}</strong></p></div><p className="pt-3 mt-3 text-xs border-t border-slate-200 text-emerald-700">✅ This allocation is saved in MongoDB.</p></div>)}
        </section>
      </section>
    </div>
  );
}
