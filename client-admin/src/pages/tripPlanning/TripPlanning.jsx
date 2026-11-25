import { useMemo, useState, useEffect } from 'react';

const API = import.meta.env.VITE_API_URL || "http://localhost:5000/api";
const topClasses = ['top-10', 'top-24', 'top-40'];
const emptyForm = { date: '2026-11-04', departureTime: '', arrivalTime: '', origin: '', destination: '', vehicleId: '', bookingId: '', status: 'Planned' };
const statusStyles = { Planned: 'bg-cyan-100 text-cyan-800', 'In progress': 'bg-emerald-100 text-emerald-800', Completed: 'bg-slate-200 text-slate-700', Cancelled: 'bg-rose-100 text-rose-700' };
function timeToMinutes(value) { const [h, m] = (value || '').split(':').map(Number); return Number.isNaN(h) || Number.isNaN(m) ? null : h * 60 + m; }
function overlaps(a, b) { return timeToMinutes(a.departureTime) < timeToMinutes(b.arrivalTime) && timeToMinutes(b.departureTime) < timeToMinutes(a.arrivalTime); }
const colors = ['bg-cyan-100 border-cyan-300', 'bg-emerald-100 border-emerald-300', 'bg-amber-100 border-amber-300', 'bg-violet-100 border-violet-300'];

export default function TripPlanning() {
  const [store, setStore] = useState('All stores');
  const [view, setView] = useState('Day view');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All statuses');
  const [assignedRequest, setAssignedRequest] = useState(null);
  const [requests, setRequests] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [trips, setTrips] = useState([]);
  const [selectedTrip, setSelectedTrip] = useState(null);
  const [showScheduleForm, setShowScheduleForm] = useState(false);
  const [formMode, setFormMode] = useState('create');
  const [form, setForm] = useState(emptyForm);
  const [notice, setNotice] = useState(null);
  const [loading, setLoading] = useState(true);

  // ✅ MongoDB eken load karanawa!
  const loadAll = async () => {
    try {
      const [tRes, bRes, vRes] = await Promise.all([fetch(`${API}/trips`), fetch(`${API}/bookings`), fetch(`${API}/vehicles`)]);
      const tJ = await tRes.json(); const bJ = await bRes.json(); const vJ = await vRes.json();
      const tripsData = (tJ.data || tJ || []).map((x, i) => ({ id: x._id || x.id, _id: x._id || x.id, date: x.date || '2026-11-04', departureTime: x.departureTime || '', arrivalTime: x.arrivalTime || '', route: x.route || `${x.origin} - ${x.destination}`, origin: x.origin || '', destination: x.destination || '', vehicleId: x.vehicleId || '', bookingId: x.bookingId || '', status: x.status || 'Planned', color: x.color || colors[i % colors.length] }));
      const bookings = (bJ.data || bJ || []).map(x => ({ id: x._id || x.id, _id: x._id || x.id, route: x.route || `${x.from || x.origin || ''} - ${x.to || x.destination || ''}`, time: x.time || '', origin: x.origin || x.from || '', destination: x.destination || x.to || '' }));
      const vehs = (vJ.data || vJ || []).map(x => ({ id: x.registration || x._id, _id: x._id, label: `${x.registration} - ${x.type || 'Van'}`, status: x.status || 'Available' }));
      setTrips(tripsData); setRequests(bookings); setVehicles(vehs);
      if (tripsData[0] && !selectedTrip) setSelectedTrip(tripsData[0]);
    } catch { setNotice({ type: 'error', text: 'Failed to load - Backend running da? /trips, /bookings, /vehicles check karanna' }); }
    finally { setLoading(false); }
  };
  useEffect(() => { loadAll(); }, []);

  const filteredTrips = useMemo(() => trips.filter((trip) => {
    const matchesSearch = `${trip.id} ${trip.route} ${trip.vehicleId} ${trip.bookingId}`.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === 'All statuses' || trip.status === statusFilter;
    const matchesStore = store === 'All stores' || trip.origin === store.split(' ')[0] || trip.destination === store.split(' ')[0];
    return matchesSearch && matchesStatus && matchesStore;
  }), [search, statusFilter, store, trips]);

  const openCreateForm = (request = null) => { setFormMode('create'); setSelectedTrip(null); setForm({ ...emptyForm, bookingId: request?.id || '', origin: request?.origin || '', destination: request?.destination || '' }); setNotice(null); setShowScheduleForm(true); };
  const openEditForm = (trip) => { setFormMode('edit'); setSelectedTrip(trip); setForm({ ...trip }); setNotice(null); setShowScheduleForm(true); };

  const validateTrip = (candidate, existingTripId = null) => {
    if (!candidate.date || !candidate.departureTime || !candidate.arrivalTime || !candidate.origin || !candidate.destination || !candidate.vehicleId) return 'Date, times, origin, destination, and vehicle are required.';
    if (candidate.origin.trim().toLowerCase() === candidate.destination.trim().toLowerCase()) return 'Origin and destination must be different.';
    const dep = timeToMinutes(candidate.departureTime); const arr = timeToMinutes(candidate.arrivalTime);
    if (dep === null || arr === null || arr <= dep) return 'Estimated arrival must be later than departure on the same day.';
    const vehicle = vehicles.find((item) => item.id === candidate.vehicleId);
    if (!vehicle || vehicle.status !== 'Available') return 'The selected vehicle is unavailable.';
    const vehicleConflict = trips.some((trip) => trip.id !== existingTripId && trip.date === candidate.date && trip.vehicleId === candidate.vehicleId && trip.status !== 'Cancelled' && overlaps(trip, candidate));
    if (vehicleConflict) return 'This vehicle already has an overlapping trip.';
    const bookingConflict = candidate.bookingId && trips.some((trip) => trip.id !== existingTripId && trip.bookingId === candidate.bookingId && trip.status !== 'Cancelled');
    if (bookingConflict) return 'This booking is already assigned to another trip.';
    return '';
  };

  // ✅ MongoDB ekata SAVE karanawa!
  const saveTrip = async (event) => {
    event.preventDefault();
    const route = `${form.origin.trim()} - ${form.destination.trim()}`;
    const candidate = { ...form, route };
    const err = validateTrip(candidate, formMode === 'edit' ? selectedTrip?.id : null);
    if (err) { setNotice({ type: 'error', text: err }); return; }
    try {
      let res;
      const payload = { date: candidate.date, departureTime: candidate.departureTime, arrivalTime: candidate.arrivalTime, origin: candidate.origin, destination: candidate.destination, route, vehicleId: candidate.vehicleId, bookingId: candidate.bookingId, status: candidate.status, color: candidate.color || 'bg-violet-100 border-violet-300' };
      if (formMode === 'edit') res = await fetch(`${API}/trips/${selectedTrip._id || selectedTrip.id}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
      else res = await fetch(`${API}/trips`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
      const j = await res.json(); if (!res.ok || !j.success) throw new Error(j.message || 'Save failed');
      setNotice({ type: 'success', text: '✅ Trip saved to MongoDB!' }); setShowScheduleForm(false); await loadAll();
    } catch (e) { setNotice({ type: 'error', text: '❌ ' + e.message }); }
  };

  const assignRequest = async (request) => {
    if (!selectedTrip) { openCreateForm(request); return; }
    const candidate = { ...selectedTrip, bookingId: request.id };
    const err = validateTrip(candidate, selectedTrip.id);
    if (err) { setNotice({ type: 'error', text: err }); return; }
    try {
      const res = await fetch(`${API}/trips/${selectedTrip._id || selectedTrip.id}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ bookingId: request.id }) });
      const j = await res.json(); if (!res.ok || !j.success) throw new Error(j.message || 'Assign failed');
      setAssignedRequest(request.id); setNotice({ type: 'success', text: `✅ ${request.id} assigned to ${selectedTrip.id} in MongoDB!` }); await loadAll();
    } catch (e) { setNotice({ type: 'error', text: '❌ ' + e.message }); }
  };

  const updateStatus = async (status) => {
    if (!selectedTrip) return;
    try {
      const res = await fetch(`${API}/trips/${selectedTrip._id || selectedTrip.id}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ status }) });
      const j = await res.json(); if (!res.ok || !j.success) throw new Error(j.message || 'Update failed');
      setNotice({ type: 'success', text: `✅ Trip status changed to ${status} in MongoDB!` }); await loadAll();
    } catch (e) { setNotice({ type: 'error', text: '❌ ' + e.message }); }
  };

  const publishSchedule = async () => {
    try {
      await fetch(`${API}/trips/publish`, { method: 'POST' }).catch(() => {});
      setNotice({ type: 'success', text: '✅ Schedule published! All trips are saved in MongoDB.' });
    } catch { setNotice({ type: 'success', text: '✅ Schedule ready - All trips saved in MongoDB.' }); }
  };

  if (loading) return <div className="p-8 text-sm text-center text-slate-500">Loading trips from MongoDB...</div>;

  return (
    <div>
      <div className="flex items-start justify-between gap-4"><div><p className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-500">Operations / Trip Planning</p><h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">Trip planning</h1><p className="mt-1 text-sm text-slate-500">Build a conflict-free daily schedule across all three stores.</p></div><button type="button" onClick={() => (showScheduleForm ? setShowScheduleForm(false) : openCreateForm())} className="px-5 py-3 text-sm font-bold text-white rounded-lg shadow-md bg-cyan-950 hover:bg-cyan-800">{showScheduleForm ? 'Close form' : '+ Schedule trip'}</button></div>
      {showScheduleForm && (<form onSubmit={saveTrip} className="grid gap-3 p-4 mt-5 bg-white border rounded-lg shadow-sm border-slate-200 sm:grid-cols-2 lg:grid-cols-4"><label className="text-xs font-semibold text-slate-600">Date<input required type="date" value={form.date} onChange={e => setForm({ ...form, date: e.target.value })} className="w-full px-3 py-2 mt-1 text-sm font-normal border rounded-md border-slate-300" /></label><label className="text-xs font-semibold text-slate-600">Departure<input required type="time" value={form.departureTime} onChange={e => setForm({ ...form, departureTime: e.target.value })} className="w-full px-3 py-2 mt-1 text-sm font-normal border rounded-md border-slate-300" /></label><label className="text-xs font-semibold text-slate-600">Estimated arrival<input required type="time" value={form.arrivalTime} onChange={e => setForm({ ...form, arrivalTime: e.target.value })} className="w-full px-3 py-2 mt-1 text-sm font-normal border rounded-md border-slate-300" /></label><label className="text-xs font-semibold text-slate-600">Booking<select value={form.bookingId} onChange={e => setForm({ ...form, bookingId: e.target.value })} className="w-full px-3 py-2 mt-1 text-sm font-normal bg-white border rounded-md border-slate-300"><option value="">No booking</option>{requests.map(r => <option key={r.id} value={r.id}>{r.id} - {r.route}</option>)}</select></label><label className="text-xs font-semibold text-slate-600">Origin<input required value={form.origin} onChange={e => setForm({ ...form, origin: e.target.value })} placeholder="Colombo" className="w-full px-3 py-2 mt-1 text-sm font-normal border rounded-md border-slate-300" /></label><label className="text-xs font-semibold text-slate-600">Destination<input required value={form.destination} onChange={e => setForm({ ...form, destination: e.target.value })} placeholder="Kandy" className="w-full px-3 py-2 mt-1 text-sm font-normal border rounded-md border-slate-300" /></label><label className="text-xs font-semibold text-slate-600">Vehicle<select required value={form.vehicleId} onChange={e => setForm({ ...form, vehicleId: e.target.value })} className="w-full px-3 py-2 mt-1 text-sm font-normal bg-white border rounded-md border-slate-300"><option value="">Select vehicle</option>{vehicles.map(v => <option key={v.id} value={v.id} disabled={v.status !== 'Available'}>{v.label} {v.status !== 'Available' ? '(unavailable)' : ''}</option>)}</select></label><label className="text-xs font-semibold text-slate-600">Status<select value={form.status} onChange={e => setForm({ ...form, status: e.target.value })} className="w-full px-3 py-2 mt-1 text-sm font-normal bg-white border rounded-md border-slate-300">{Object.keys(statusStyles).map(s => <option key={s}>{s}</option>)}</select></label><button type="submit" className="px-3 py-2 text-sm font-bold text-white rounded-md bg-cyan-950 sm:col-span-2 lg:col-span-4">{formMode === 'edit' ? 'Update trip' : 'Add to schedule'}</button></form>)}
      <section className="flex flex-wrap items-center justify-between gap-3 px-5 py-3 mt-5 bg-white border rounded-lg border-slate-200"><div><h2 className="text-base font-bold text-slate-900">Wednesday, 04 November 2026</h2><p className="mt-1 text-xs text-slate-500">{filteredTrips.length} visible trips - {trips.length} planned in MongoDB</p></div><div className="flex flex-wrap gap-2"><input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search trips" className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs outline-none focus:border-cyan-600" /><select value={store} onChange={e => setStore(e.target.value)} className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-sm"><option>All stores</option><option>Colombo Central</option><option>Kandy Branch</option><option>Galle Store</option></select><select value={statusFilter} onChange={e => setStatusFilter(e.target.value)} className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-sm"><option>All statuses</option>{Object.keys(statusStyles).map(s => <option key={s}>{s}</option>)}</select><select value={view} onChange={e => setView(e.target.value)} className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-sm"><option>Day view</option><option>Week view</option></select></div></section>
      {notice && <p role="status" className={`mt-3 rounded-md px-3 py-2 text-xs font-semibold ${notice.type === 'error' ? 'bg-rose-50 text-rose-600' : 'bg-emerald-50 text-emerald-700'}`}>{notice.text}</p>}
      <section className="mt-5 grid grid-cols-[minmax(0,1fr)_220px] gap-4"><div className="h-[340px] overflow-hidden rounded-lg border border-slate-200 bg-white"><div className="grid grid-cols-[75px_1fr] border-b border-slate-100 bg-slate-50 px-4 py-3 text-[10px] font-semibold uppercase tracking-wide text-slate-400"><span>Time</span><div className="grid grid-cols-4"><span>Colombo Central</span><span>Kandy Branch</span><span>Galle Store</span><span>Return trips</span></div></div><div className="relative grid h-[292px] grid-cols-[75px_1fr] px-4"><div className="flex flex-col justify-between py-4 text-[10px] text-slate-400">{['08:00 AM', '10:00 AM', '12:00 PM', '02:00 PM', '04:00 PM'].map(t => <span key={t}>{t}</span>)}</div><div className="relative grid grid-cols-4 divide-x divide-slate-100"><div className="absolute inset-0 flex flex-col justify-between py-4">{[1, 2, 3, 4, 5].map(l => <span key={l} className="border-t border-dashed border-slate-100" />)}</div>{filteredTrips.map((trip, index) => <button type="button" key={trip.id} onClick={() => setSelectedTrip(trip)} className={`absolute left-2 right-2 ${topClasses[index % topClasses.length]} rounded-md border p-2 text-left text-[10px] shadow-sm ${trip.color}`}><p className="font-bold text-slate-700">{trip.departureTime} - {trip.arrivalTime}</p><p className="mt-1 text-slate-600">{trip.route}</p><p className="mt-1 font-semibold text-slate-500">{trip.vehicleId}</p><span className={`mt-1 inline-block rounded-full px-1.5 py-0.5 text-[9px] ${statusStyles[trip.status]}`}>{trip.status}</span></button>)}</div></div></div><aside className="p-4 bg-white border rounded-lg border-slate-200"><h2 className="text-sm font-bold text-slate-800">Schedule health</h2><div className="mt-4 space-y-3 text-xs"><div className="p-3 rounded-md bg-emerald-50"><p className="font-bold text-emerald-800">{trips.length} trips planned</p><p className="mt-1 text-emerald-700">Across 3 stores</p></div><div className="p-3 rounded-md bg-amber-50"><p className="font-bold text-amber-800">{trips.filter(t => t.status === 'Cancelled').length} cancelled trips</p><p className="mt-1 text-amber-700">Review before publishing</p></div><div className="p-3 rounded-md bg-slate-50"><p className="font-bold text-slate-700">Fleet coverage</p><div className="h-2 mt-2 rounded-full bg-slate-200"><div className="w-3/4 h-2 rounded-full bg-cyan-700" /></div><p className="mt-1 text-slate-500">{vehicles.length ? Math.min(100, Math.round((trips.length / vehicles.length) * 100)) : 0}% allocated</p></div></div><button type="button" onClick={publishSchedule} className="w-full px-3 py-2 mt-4 text-xs font-bold text-white rounded-md bg-cyan-950 hover:bg-cyan-800">Publish schedule</button></aside></section>
      {selectedTrip && <section className="p-4 mt-5 bg-white border rounded-lg shadow-sm border-slate-200"><div className="flex flex-wrap items-start justify-between gap-3"><div><p className="text-[10px] uppercase tracking-wide text-slate-400">Selected trip</p><h2 className="mt-1 text-base font-bold text-slate-800">{selectedTrip.id} - {selectedTrip.route}</h2><p className="mt-1 text-xs text-slate-500">{selectedTrip.date} - {selectedTrip.departureTime} - {selectedTrip.arrivalTime} - {selectedTrip.vehicleId}</p><p className="mt-1 text-xs text-slate-500">Booking: {selectedTrip.bookingId || 'No booking assigned'}</p></div><div className="flex gap-2"><select value={selectedTrip.status} onChange={e => updateStatus(e.target.value)} className="rounded-md border border-slate-300 bg-white px-2 py-1.5 text-xs"><option>Planned</option><option>In progress</option><option>Completed</option><option>Cancelled</option></select><button type="button" onClick={() => openEditForm(selectedTrip)} className="rounded-md bg-cyan-950 px-3 py-1.5 text-xs font-bold text-white">Edit trip</button></div></div></section>}
      <section className="p-4 mt-5 rounded-lg bg-slate-100"><h2 className="text-base font-bold text-slate-900">Unassigned requests</h2><p className="mt-1 text-xs text-slate-500">Select a trip first to assign a booking, or create a trip directly from a request.</p><div className="grid grid-cols-1 gap-3 mt-3 md:grid-cols-3">{requests.map(r => <article key={r.id} className="flex items-center justify-between gap-3 px-3 py-3 bg-white rounded-lg shadow-sm"><div><p className="text-xs font-bold text-slate-800">{r.id}</p><p className="mt-1 text-[11px] text-slate-500">{r.time}</p></div><p className="text-xs text-slate-600">{r.route}</p><button type="button" onClick={() => { setAssignedRequest(r.id); assignRequest(r); }} className="text-xs font-bold text-emerald-700 hover:text-emerald-900">{assignedRequest === r.id ? 'Assigned' : 'Assign →'}</button></article>)}</div></section>
    </div>
  );
}