import { useState } from 'react';

const requests = [
  ['BK-1045', 'Colombo - Galle', '11:30 AM'],
  ['BK-1047', 'Galle - Colombo', '01:15 PM'],
  ['BK-1042', 'Colombo - Kandy', '03:00 PM'],
];

const initialTrips = [
  { id: 'trip-1', time: '08:30 AM', route: 'Colombo - Kandy', vehicle: 'VH-024', color: 'bg-cyan-100 border-cyan-300' },
  { id: 'trip-2', time: '10:00 AM', route: 'Kandy - Galle', vehicle: 'VH-018', color: 'bg-emerald-100 border-emerald-300' },
  { id: 'trip-3', time: '11:15 AM', route: 'Galle - Colombo', vehicle: 'VH-011', color: 'bg-amber-100 border-amber-300' },
];

const topClasses = ['top-10', 'top-24', 'top-40'];

export default function TripPlanning() {
  const [store, setStore] = useState('All stores');
  const [view, setView] = useState('Day view');
  const [assignedRequest, setAssignedRequest] = useState(null);
  const [trips, setTrips] = useState(initialTrips);
  const [showScheduleForm, setShowScheduleForm] = useState(false);
  const [newTrip, setNewTrip] = useState({ time: '', route: '', vehicle: '' });

  const scheduleTrip = (event) => {
    event.preventDefault();
    if (!newTrip.time || !newTrip.route || !newTrip.vehicle) return;
    setTrips([...trips, {
      id: `trip-${trips.length + 1}`,
      ...newTrip,
      color: 'bg-violet-100 border-violet-300',
    }]);
    setNewTrip({ time: '', route: '', vehicle: '' });
    setShowScheduleForm(false);
  };

  return (
    <div>
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-500">
            Operations / Trip Planning
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">Trip planning</h1>
          <p className="mt-1 text-sm text-slate-500">Build a conflict-free daily schedule across all three stores.</p>
        </div>
        <button type="button" onClick={() => setShowScheduleForm((visible) => !visible)} className="rounded-lg bg-cyan-950 px-5 py-3 text-sm font-bold text-white shadow-md hover:bg-cyan-800">
          {showScheduleForm ? 'Close form' : '+ Schedule trip'}
        </button>
      </div>

      {showScheduleForm && (
        <form onSubmit={scheduleTrip} className="mt-5 grid gap-3 rounded-lg border border-slate-200 bg-white p-4 shadow-sm sm:grid-cols-4">
          <input required value={newTrip.time} onChange={(event) => setNewTrip({ ...newTrip, time: event.target.value })} placeholder="08:30 AM" aria-label="Trip time" className="rounded-md border border-slate-300 px-3 py-2 text-sm" />
          <input required value={newTrip.route} onChange={(event) => setNewTrip({ ...newTrip, route: event.target.value })} placeholder="Colombo - Kandy" aria-label="Trip route" className="rounded-md border border-slate-300 px-3 py-2 text-sm" />
          <input required value={newTrip.vehicle} onChange={(event) => setNewTrip({ ...newTrip, vehicle: event.target.value })} placeholder="VH-024" aria-label="Vehicle" className="rounded-md border border-slate-300 px-3 py-2 text-sm" />
          <button type="submit" className="rounded-md bg-cyan-950 px-3 py-2 text-sm font-bold text-white">Add to schedule</button>
        </form>
      )}

      <section className="mt-5 flex items-center justify-between rounded-lg border border-slate-200 bg-white px-5 py-3" aria-label="Schedule controls">
        <div>
          <h2 className="text-base font-bold text-slate-900">Wednesday, 04 November 2026</h2>
          <p className="mt-1 text-xs text-slate-500">Today · 18 planned trips</p>
        </div>
        <div className="flex gap-3">
          <select value={store} onChange={(event) => setStore(event.target.value)} className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-sm">
            <option>All stores</option>
            <option>Colombo Central</option>
            <option>Kandy Branch</option>
            <option>Galle Store</option>
          </select>
          <select value={view} onChange={(event) => setView(event.target.value)} className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-sm">
            <option>Day view</option>
            <option>Week view</option>
          </select>
        </div>
      </section>

      <section className="mt-5 grid grid-cols-[minmax(0,1fr)_220px] gap-4" aria-label="Daily trip schedule">
        <div className="h-[340px] overflow-hidden rounded-lg border border-slate-200 bg-white">
          <div className="grid grid-cols-[75px_1fr] border-b border-slate-100 bg-slate-50 px-4 py-3 text-[10px] font-semibold uppercase tracking-wide text-slate-400">
            <span>Time</span>
            <div className="grid grid-cols-4">
              <span>Colombo Central</span>
              <span>Kandy Branch</span>
              <span>Galle Store</span>
              <span>Return trips</span>
            </div>
          </div>
          <div className="relative grid h-[292px] grid-cols-[75px_1fr] px-4">
            <div className="flex flex-col justify-between py-4 text-[10px] text-slate-400">
              {['08:00 AM', '10:00 AM', '12:00 PM', '02:00 PM', '04:00 PM'].map((time) => <span key={time}>{time}</span>)}
            </div>
            <div className="relative grid grid-cols-4 divide-x divide-slate-100">
              <div className="absolute inset-0 flex flex-col justify-between py-4">
                {[1, 2, 3, 4, 5].map((line) => <span key={line} className="border-t border-dashed border-slate-100" />)}
              </div>
              {trips.map(({ id, time, route, vehicle, color }, index) => (
                <div key={id} className="relative">
                  <div className={`absolute left-2 right-2 ${topClasses[index % topClasses.length]} rounded-md border p-2 text-[10px] shadow-sm ${color}`}>
                    <p className="font-bold text-slate-700">{time}</p>
                    <p className="mt-1 text-slate-600">{route}</p>
                    <p className="mt-1 font-semibold text-slate-500">{vehicle}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
        <aside className="rounded-lg border border-slate-200 bg-white p-4">
          <h2 className="text-sm font-bold text-slate-800">Schedule health</h2>
          <div className="mt-4 space-y-3 text-xs">
            <div className="rounded-md bg-emerald-50 p-3"><p className="font-bold text-emerald-800">18 trips planned</p><p className="mt-1 text-emerald-700">Across 3 stores</p></div>
            <div className="rounded-md bg-amber-50 p-3"><p className="font-bold text-amber-800">2 conflicts found</p><p className="mt-1 text-amber-700">Review before publishing</p></div>
            <div className="rounded-md bg-slate-50 p-3"><p className="font-bold text-slate-700">Fleet coverage</p><div className="mt-2 h-2 rounded-full bg-slate-200"><div className="h-2 w-3/4 rounded-full bg-cyan-700" /></div><p className="mt-1 text-slate-500">75% allocated</p></div>
          </div>
          <button type="button" className="mt-4 w-full rounded-md bg-cyan-950 px-3 py-2 text-xs font-bold text-white hover:bg-cyan-800">Publish schedule</button>
        </aside>
      </section>

      <section className="mt-5 rounded-lg bg-slate-100 p-4" aria-label="Unassigned requests">
        <h2 className="text-base font-bold text-slate-900">Unassigned requests</h2>
        <p className="mt-1 text-xs text-slate-500">Drag these into an open time slot or assign from the booking.</p>
        <div className="mt-3 grid grid-cols-3 gap-7">
          {requests.map(([id, route, time]) => (
            <article key={id} className="flex items-center justify-between rounded-lg bg-white px-3 py-3 shadow-sm">
              <div>
                <p className="text-xs font-bold text-slate-800">{id}</p>
                <p className="mt-1 text-[11px] text-slate-500">{time}</p>
              </div>
              <p className="text-xs text-slate-600">{route}</p>
              <button
                type="button"
                onClick={() => setAssignedRequest(id)}
                className="text-xs font-bold text-emerald-700 hover:text-emerald-900"
              >
                {assignedRequest === id ? 'Assigned' : 'Assign →'}
              </button>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
