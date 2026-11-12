import React, { useMemo, useState } from 'react';

const bays = [
  { name: 'Bay 1', type: 'Large Trucks & Heavy loads', state: 'Active', stateColor: '#16845b' },
  { name: 'Bay 2', type: 'Medium Trucks & Pickups', state: 'Truck waiting', stateColor: '#5559b8' },
  { name: 'Bay 3', type: 'Small Vans & Parcels', state: 'Available', stateColor: '#16845b' },
];

const vehicles = [
  { id: 'WP CA 9024', type: 'BT Isuzu', driver: 'S. Kumara' },
  { id: 'WP QA 542', type: 'T Prime Mover', driver: 'H. Lakmal' },
  { id: 'TR-1043', type: 'Isuzu Rigid Truck', driver: 'P. Nimal' },
  { id: 'QC-1047', type: 'Caterpillar', driver: 'Not assigned' },
  { id: 'TR-1041', type: 'Isuzu Journey', driver: 'D. Perera' },
  { id: 'TR-1039', type: 'Isuzu Rigid Truck', driver: 'A. Fernando' },
  { id: 'WP AP 7122', type: 'Toyota Hiace', driver: 'R. Silva' },
];

const initialSchedules = [
  { id: 'slot-1', date: '2026-11-04', bay: 'Bay 1', startTime: '08:00', endTime: '09:30', vehicleId: 'WP CA 9024', tripId: 'TRIP-1048', route: 'Colombo → Kandy Hub', status: 'Completed' },
  { id: 'slot-2', date: '2026-11-04', bay: 'Bay 1', startTime: '10:00', endTime: '11:00', vehicleId: 'WP QA 542', tripId: 'TRIP-1049', route: 'Colombo → Galle Store', status: 'Currently Loading' },
  { id: 'slot-3', date: '2026-11-04', bay: 'Bay 1', startTime: '13:00', endTime: '14:00', vehicleId: 'TR-1043', tripId: 'TRIP-1050', route: 'Kandy Regional Depot → Colombo', status: 'Inbound' },
  { id: 'slot-4', date: '2026-11-04', bay: 'Bay 2', startTime: '09:00', endTime: '10:30', vehicleId: 'QC-1047', tripId: 'TRIP-1051', route: 'Galle Hub → Colombo', status: 'At Gate' },
  { id: 'slot-5', date: '2026-11-04', bay: 'Bay 2', startTime: '11:00', endTime: '12:00', vehicleId: 'TR-1041', tripId: 'TRIP-1052', route: 'Kandy → Colombo Central', status: 'Available' },
  { id: 'slot-6', date: '2026-11-04', bay: 'Bay 2', startTime: '14:00', endTime: '15:00', vehicleId: 'WP CA 9024', tripId: 'TRIP-1053', route: 'Colombo Central → Galle', status: 'Reserved' },
  { id: 'slot-7', date: '2026-11-04', bay: 'Bay 3', startTime: '08:30', endTime: '09:30', vehicleId: 'WP AP 7122', tripId: 'TRIP-1054', route: 'Colombo → Local Retail Drop', status: 'Completed' },
  { id: 'slot-8', date: '2026-11-04', bay: 'Bay 3', startTime: '10:30', endTime: '11:30', vehicleId: 'TR-1039', tripId: 'TRIP-1055', route: 'Colombo → Kandy Branch', status: 'Reserved' },
];

const statusColors = {
  Completed: ['#16845b', '#e9f8f0'],
  'Currently Loading': ['#b26b00', '#fff5df'],
  Inbound: ['#5559b8', '#eff0ff'],
  'At Gate': ['#5559b8', '#eff0ff'],
  Available: ['#16845b', '#e9f8f0'],
  Reserved: ['#b26b00', '#fff5df'],
  'Arriving Soon': ['#5559b8', '#eff0ff'],
  Cancelled: ['#b33a3a', '#fff0f0'],
};

const statusOptions = ['Reserved', 'Available', 'At Gate', 'Currently Loading', 'Inbound', 'Arriving Soon', 'Completed', 'Cancelled'];
const emptyForm = { date: '2026-11-04', bay: 'Bay 1', startTime: '', endTime: '', vehicleId: '', tripId: '', route: '', status: 'Reserved' };

const styles = {
  page: { minHeight: '100vh', display: 'flex', background: '#f7f9fa', color: '#24353b', fontFamily: 'Inter, Arial, sans-serif' },
  sidebar: { width: 218, flexShrink: 0, position: 'relative', background: '#07353d', color: '#b7c8ca', minHeight: '100vh' },
  content: { flex: 1, minWidth: 0 },
  topbar: { height: 66, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 34px', background: '#fff', borderBottom: '1px solid #e1e8e9' },
  main: { maxWidth: 1120, margin: '0 auto', padding: '28px 34px 48px' },
  card: { background: '#fff', border: '1px solid #dfe7e8', borderRadius: 8, boxShadow: '0 2px 8px rgba(20, 54, 60, .04)' },
  muted: { color: '#718187' },
};

function Badge({ children, color, background }) {
  return <span style={{ borderRadius: 99, padding: '4px 8px', fontSize: 10, fontWeight: 700, color, background, whiteSpace: 'nowrap' }}>{children}</span>;
}

function displayTime(value) {
  const [hours, minutes] = value.split(':').map(Number);
  const period = hours >= 12 ? 'PM' : 'AM';
  const displayHour = hours % 12 || 12;
  return `${String(displayHour).padStart(2, '0')}:${String(minutes).padStart(2, '0')} ${period}`;
}

function timeToMinutes(value) {
  const [hours, minutes] = value.split(':').map(Number);
  return Number.isNaN(hours) || Number.isNaN(minutes) ? null : hours * 60 + minutes;
}

function overlaps(first, second) {
  return timeToMinutes(first.startTime) < timeToMinutes(second.endTime)
    && timeToMinutes(second.startTime) < timeToMinutes(first.endTime);
}

function dateForDay(day) {
  return new Date(Date.UTC(2026, 10, 4 + day));
}

function dateInputValue(day) {
  return dateForDay(day).toISOString().slice(0, 10);
}

function dateLabel(day) {
  return dateForDay(day).toLocaleDateString('en-US', {
    weekday: 'long',
    day: '2-digit',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

export default function StoreSchedule() {
  const [day, setDay] = useState(0);
  const [search, setSearch] = useState('');
  const [schedules, setSchedules] = useState(initialSchedules);
  const [selectedSchedule, setSelectedSchedule] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [formMode, setFormMode] = useState('create');
  const [form, setForm] = useState(emptyForm);
  const [notice, setNotice] = useState(null);

  const selectedDate = dateInputValue(day);
  const visibleSchedules = useMemo(() => schedules.filter((schedule) => {
    if (schedule.date !== selectedDate) return false;
    return `${schedule.vehicleId} ${schedule.tripId} ${schedule.route} ${schedule.status}`.toLowerCase().includes(search.toLowerCase());
  }), [schedules, selectedDate, search]);
  const arrivals = visibleSchedules.map((schedule) => {
    const vehicle = vehicles.find((item) => item.id === schedule.vehicleId);
    return [schedule, vehicle];
  });

  const openCreateForm = () => {
    setFormMode('create');
    setForm({ ...emptyForm, date: selectedDate });
    setNotice(null);
    setShowForm(true);
  };

  const openEditForm = (schedule) => {
    setFormMode('edit');
    setForm({ ...schedule });
    setSelectedSchedule(schedule);
    setNotice(null);
    setShowForm(true);
  };

  const validateSchedule = (candidate, existingId = null) => {
    if (!candidate.date || !candidate.bay || !candidate.startTime || !candidate.endTime || !candidate.vehicleId || !candidate.tripId || !candidate.route.trim()) {
      return 'Date, bay, time, vehicle, trip, and route are required.';
    }
    if (timeToMinutes(candidate.endTime) <= timeToMinutes(candidate.startTime)) {
      return 'End time must be later than start time.';
    }
    const vehicleConflict = schedules.some((schedule) =>
      schedule.id !== existingId
      && schedule.date === candidate.date
      && schedule.vehicleId === candidate.vehicleId
      && schedule.status !== 'Cancelled'
      && overlaps(schedule, candidate),
    );
    if (vehicleConflict) return `${candidate.vehicleId} already has an overlapping schedule on this date.`;
    const bayConflict = schedules.some((schedule) =>
      schedule.id !== existingId
      && schedule.date === candidate.date
      && schedule.bay === candidate.bay
      && schedule.status !== 'Cancelled'
      && overlaps(schedule, candidate),
    );
    if (bayConflict) return `${candidate.bay} already has an overlapping schedule on this date.`;
    return '';
  };

  const saveSchedule = (event) => {
    event.preventDefault();
    const candidate = { ...form, route: form.route.trim(), tripId: form.tripId.trim() };
    const error = validateSchedule(candidate, formMode === 'edit' ? selectedSchedule.id : null);
    if (error) {
      setNotice({ type: 'error', text: error });
      return;
    }
    if (formMode === 'edit') {
      setSchedules((current) => current.map((schedule) => (schedule.id === selectedSchedule.id ? candidate : schedule)));
      setSelectedSchedule(candidate);
      setNotice({ type: 'success', text: 'Schedule updated locally. No backend schedule endpoint exists, so it was not saved to the server.' });
    } else {
      const newSchedule = { ...candidate, id: `slot-${Date.now()}` };
      setSchedules((current) => [...current, newSchedule]);
      setSelectedSchedule(newSchedule);
      setNotice({ type: 'success', text: 'Schedule created locally. No backend schedule endpoint exists, so it was not saved to the server.' });
    }
    setShowForm(false);
  };

  const updateStatus = (status) => {
    if (!selectedSchedule) return;
    const updated = { ...selectedSchedule, status };
    setSchedules((current) => current.map((schedule) => (schedule.id === selectedSchedule.id ? updated : schedule)));
    setSelectedSchedule(updated);
    setNotice({ type: 'success', text: `Schedule status changed to ${status} locally.` });
  };

  return (
    <div style={styles.page}>
      <aside style={styles.sidebar}>
        <div style={{ padding: '20px 18px', borderBottom: '1px solid #174b52' }}><div style={{ display: 'flex', alignItems: 'center', gap: 10 }}><span style={{ width: 30, height: 30, display: 'grid', placeItems: 'center', borderRadius: 7, background: '#f7ab4c', color: '#4d2a0a', fontWeight: 800 }}>M</span><div><strong style={{ display: 'block', color: '#fff', fontSize: 12 }}>Smart Fleet and Store</strong><small style={{ color: '#7fc7c8', fontSize: 8, letterSpacing: 1 }}>STORE OPERATIONS</small></div></div></div>
        <div style={{ padding: 14 }}><div style={{ padding: '11px 12px', borderRadius: 7, background: '#0c4851', marginBottom: 22 }}><strong style={{ display: 'block', color: '#fff', fontSize: 11 }}>Colombo Central</strong><small style={{ fontSize: 9 }}>Main logistics hub</small></div><small style={{ display: 'block', padding: '0 10px 8px', color: '#6ec0c3', fontSize: 9, letterSpacing: 1.5, fontWeight: 700 }}>WORKSPACE</small>{['Store dashboard', 'Create booking', 'Booking status', 'Store schedule', 'Goods handover'].map((item) => <button type="button" key={item} style={{ display: 'flex', width: '100%', gap: 10, alignItems: 'center', padding: '10px', border: 0, borderRadius: 7, background: item === 'Store schedule' ? '#1b5960' : 'transparent', color: item === 'Store schedule' ? '#fff' : '#b7c8ca', textAlign: 'left', fontSize: 11, cursor: 'pointer' }}><span style={{ color: '#8acfd0' }}>▦</span>{item}</button>)}</div>
        <div style={{ position: 'absolute', right: 0, bottom: 0, left: 0, display: 'flex', gap: 9, alignItems: 'center', padding: 14, background: '#0b424b', borderTop: '1px solid #174b52' }}><span style={{ width: 29, height: 29, display: 'grid', placeItems: 'center', borderRadius: '50%', background: '#718187', color: '#fff', fontSize: 9, fontWeight: 700 }}>YW</span><div><strong style={{ display: 'block', color: '#fff', fontSize: 10 }}>Yasith Weerasinghe</strong><small style={{ fontSize: 9 }}>Store manager</small></div></div>
      </aside>

      <div style={styles.content}>
        <header style={styles.topbar}><div><small style={{ display: 'block', color: '#87969a', fontSize: 9, fontWeight: 700, letterSpacing: 1 }}>WEDNESDAY, 04 NOVEMBER 2026</small><strong style={{ fontSize: 13 }}>Colombo Central · Store Portal Workspace</strong></div><div style={{ display: 'flex', alignItems: 'center', gap: 15 }}><input aria-label="Search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search bookings, items, vehicles..." style={{ width: 235, padding: '9px 12px', border: '1px solid #dfe7e8', borderRadius: 7, fontSize: 10 }} /><span style={{ color: '#718187', fontSize: 18 }}>♧</span><span style={{ width: 29, height: 29, display: 'grid', placeItems: 'center', borderRadius: '50%', background: '#f7ab4c', color: '#4d2a0a', fontSize: 9, fontWeight: 700 }}>YW</span></div></header>

        <main style={styles.main}>
          <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}><div><small style={{ color: '#718187', fontSize: 9, fontWeight: 700, letterSpacing: 1 }}>OPERATIONS / STORE SCHEDULE</small><h1 style={{ margin: '8px 0 4px', color: '#172d33', fontSize: 25 }}>Store loading schedule</h1><p style={{ ...styles.muted, margin: 0, fontSize: 11 }}>See when trucks are arriving and ensure loading by date.</p></div><button type="button" onClick={() => (showForm ? setShowForm(false) : openCreateForm())} style={{ padding: '10px 14px', border: 0, borderRadius: 7, background: '#07353d', color: '#fff', fontSize: 10, fontWeight: 700, cursor: 'pointer' }}>{showForm ? 'Close form' : '+ Book a loading slot'}</button></div>

          {showForm && <form onSubmit={saveSchedule} style={{ ...styles.card, display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 10, marginTop: 14, padding: 14 }}><label style={{ ...styles.muted, fontSize: 10, fontWeight: 700 }}>Date<input required type="date" value={form.date} onChange={(event) => setForm({ ...form, date: event.target.value })} style={{ display: 'block', width: '100%', boxSizing: 'border-box', marginTop: 5, padding: 8, border: '1px solid #dfe7e8', borderRadius: 5, fontSize: 10 }} /></label><label style={{ ...styles.muted, fontSize: 10, fontWeight: 700 }}>Bay<select required value={form.bay} onChange={(event) => setForm({ ...form, bay: event.target.value })} style={{ display: 'block', width: '100%', boxSizing: 'border-box', marginTop: 5, padding: 8, border: '1px solid #dfe7e8', borderRadius: 5, background: '#fff', fontSize: 10 }}>{bays.map((bay) => <option key={bay.name}>{bay.name}</option>)}</select></label><label style={{ ...styles.muted, fontSize: 10, fontWeight: 700 }}>Start time<input required type="time" value={form.startTime} onChange={(event) => setForm({ ...form, startTime: event.target.value })} style={{ display: 'block', width: '100%', boxSizing: 'border-box', marginTop: 5, padding: 8, border: '1px solid #dfe7e8', borderRadius: 5, fontSize: 10 }} /></label><label style={{ ...styles.muted, fontSize: 10, fontWeight: 700 }}>End time<input required type="time" value={form.endTime} onChange={(event) => setForm({ ...form, endTime: event.target.value })} style={{ display: 'block', width: '100%', boxSizing: 'border-box', marginTop: 5, padding: 8, border: '1px solid #dfe7e8', borderRadius: 5, fontSize: 10 }} /></label><label style={{ ...styles.muted, fontSize: 10, fontWeight: 700 }}>Vehicle<select required value={form.vehicleId} onChange={(event) => setForm({ ...form, vehicleId: event.target.value })} style={{ display: 'block', width: '100%', boxSizing: 'border-box', marginTop: 5, padding: 8, border: '1px solid #dfe7e8', borderRadius: 5, background: '#fff', fontSize: 10 }}><option value="">Select vehicle</option>{vehicles.map((vehicle) => <option key={vehicle.id} value={vehicle.id}>{vehicle.id} · {vehicle.type}</option>)}</select></label><label style={{ ...styles.muted, fontSize: 10, fontWeight: 700 }}>Trip ID<input required value={form.tripId} onChange={(event) => setForm({ ...form, tripId: event.target.value })} placeholder="TRIP-1056" style={{ display: 'block', width: '100%', boxSizing: 'border-box', marginTop: 5, padding: 8, border: '1px solid #dfe7e8', borderRadius: 5, fontSize: 10 }} /></label><label style={{ ...styles.muted, fontSize: 10, fontWeight: 700 }}>Route<input required value={form.route} onChange={(event) => setForm({ ...form, route: event.target.value })} placeholder="Colombo → Kandy Hub" style={{ display: 'block', width: '100%', boxSizing: 'border-box', marginTop: 5, padding: 8, border: '1px solid #dfe7e8', borderRadius: 5, fontSize: 10 }} /></label><label style={{ ...styles.muted, fontSize: 10, fontWeight: 700 }}>Status<select value={form.status} onChange={(event) => setForm({ ...form, status: event.target.value })} style={{ display: 'block', width: '100%', boxSizing: 'border-box', marginTop: 5, padding: 8, border: '1px solid #dfe7e8', borderRadius: 5, background: '#fff', fontSize: 10 }}>{statusOptions.map((status) => <option key={status}>{status}</option>)}</select></label><button type="submit" style={{ gridColumn: '1 / -1', padding: '9px 12px', border: 0, borderRadius: 5, background: '#16845b', color: '#fff', fontSize: 10, fontWeight: 700, cursor: 'pointer' }}>{formMode === 'edit' ? 'Update schedule' : 'Create schedule'}</button></form>}

          <section style={{ ...styles.card, display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 22, padding: '12px 14px' }}><button type="button" onClick={() => { setDay(day - 1); setSelectedSchedule(null); }} style={{ border: '1px solid #dfe7e8', borderRadius: 5, background: '#fff', color: '#718187', cursor: 'pointer' }}>‹</button><div style={{ textAlign: 'center' }}><strong style={{ display: 'block', fontSize: 11 }}>{day === 0 ? `Today, ${dateLabel(day)}` : dateLabel(day)}</strong><small style={{ ...styles.muted, fontSize: 9 }}>Colombo Central · {visibleSchedules.length} scheduled movements</small></div><button type="button" onClick={() => { setDay(day + 1); setSelectedSchedule(null); }} style={{ border: '1px solid #dfe7e8', borderRadius: 5, background: '#fff', color: '#718187', cursor: 'pointer' }}>›</button></section>

          {notice && <p role="status" style={{ margin: '12px 0 0', padding: '9px 12px', borderRadius: 5, background: notice.type === 'error' ? '#fff0f0' : '#fff5df', color: notice.type === 'error' ? '#b33a3a' : '#8a5a00', fontSize: 10, fontWeight: 700 }}>{notice.text}</p>}

          <section style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 14, marginTop: 16 }}>
            {bays.map((bay) => <article key={bay.name} style={{ ...styles.card, padding: 13 }}><div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #edf1f1', paddingBottom: 12 }}><div><strong style={{ display: 'block', fontSize: 12 }}>{bay.name}</strong><small style={{ ...styles.muted, fontSize: 9 }}>{bay.type}</small></div><Badge color={bay.stateColor} background={`${bay.stateColor}18`}>{bay.state}</Badge></div><div style={{ marginTop: 10 }}>{visibleSchedules.filter((schedule) => schedule.bay === bay.name).map((schedule) => { const vehicle = vehicles.find((item) => item.id === schedule.vehicleId); const [color, background] = statusColors[schedule.status] || statusColors.Reserved; return <button type="button" key={schedule.id} onClick={() => setSelectedSchedule(schedule)} style={{ display: 'block', width: '100%', padding: 9, marginBottom: 8, border: selectedSchedule?.id === schedule.id ? '1px solid #16845b' : '1px solid #edf1f1', borderRadius: 6, background: selectedSchedule?.id === schedule.id ? '#f2fbf6' : '#fff', textAlign: 'left', cursor: 'pointer' }}><div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}><small style={{ ...styles.muted, fontSize: 9 }}>{displayTime(schedule.startTime)} - {displayTime(schedule.endTime)}</small><Badge color={color} background={background}>{schedule.status}</Badge></div><strong style={{ display: 'block', marginTop: 8, fontSize: 10 }}>{schedule.vehicleId}</strong><small style={{ ...styles.muted, display: 'block', marginTop: 4, fontSize: 9 }}>{schedule.route}</small><small style={{ ...styles.muted, display: 'block', marginTop: 3, fontSize: 8 }}>{schedule.tripId} · {vehicle?.type || 'Vehicle details unavailable'}</small></button>; })}</div></article>)}
          </section>

          {selectedSchedule && <section style={{ ...styles.card, marginTop: 16, padding: 14 }}><div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12 }}><div><small style={{ ...styles.muted, fontSize: 9, letterSpacing: 1 }}>SELECTED SCHEDULE</small><strong style={{ display: 'block', marginTop: 5, fontSize: 12 }}>{selectedSchedule.tripId} · {selectedSchedule.route}</strong><small style={{ ...styles.muted, display: 'block', marginTop: 5, fontSize: 9 }}>{selectedSchedule.date} · {displayTime(selectedSchedule.startTime)} - {displayTime(selectedSchedule.endTime)} · {selectedSchedule.bay}</small><small style={{ ...styles.muted, display: 'block', marginTop: 4, fontSize: 9 }}>Vehicle: {selectedSchedule.vehicleId} · {vehicles.find((vehicle) => vehicle.id === selectedSchedule.vehicleId)?.type || 'Unknown'} · Driver: {vehicles.find((vehicle) => vehicle.id === selectedSchedule.vehicleId)?.driver || 'Not assigned'}</small></div><div style={{ display: 'flex', gap: 8, alignItems: 'center' }}><select aria-label="Schedule status" value={selectedSchedule.status} onChange={(event) => updateStatus(event.target.value)} style={{ padding: '7px 8px', border: '1px solid #dfe7e8', borderRadius: 5, background: '#fff', fontSize: 10 }}>{statusOptions.map((status) => <option key={status}>{status}</option>)}</select><button type="button" onClick={() => openEditForm(selectedSchedule)} style={{ padding: '8px 11px', border: 0, borderRadius: 5, background: '#07353d', color: '#fff', fontSize: 10, fontWeight: 700, cursor: 'pointer' }}>Edit schedule</button></div></div></section>}

          <section style={{ ...styles.card, marginTop: 18, overflow: 'hidden' }}><div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '13px 15px', borderBottom: '1px solid #edf1f1' }}><div><strong style={{ display: 'block', fontSize: 12 }}>Upcoming truck arrivals today</strong><small style={{ ...styles.muted, display: 'block', marginTop: 4, fontSize: 9 }}>Simple timeline of scheduled vehicles arriving at the loading docks.</small></div><small style={{ ...styles.muted, fontSize: 9 }}>{arrivals.length} movements total</small></div>{arrivals.length ? arrivals.map(([schedule, vehicle]) => { const [color, background] = statusColors[schedule.status] || statusColors.Reserved; return <div key={schedule.id} style={{ display: 'grid', gridTemplateColumns: '125px 1.2fr 1.3fr 120px', gap: 14, alignItems: 'center', padding: '11px 15px', borderBottom: '1px solid #edf1f1', fontSize: 9 }}><strong style={styles.muted}>{displayTime(schedule.startTime)} - {displayTime(schedule.endTime)}</strong><strong>{schedule.vehicleId} ({vehicle?.type || 'Vehicle'})</strong><span style={styles.muted}>{schedule.route}</span><Badge color={color} background={background}>{schedule.status}</Badge></div>; }) : <p style={{ margin: 0, padding: 16, ...styles.muted, fontSize: 10 }}>No schedules match your search.</p>}</section>
        </main>
      </div>
    </div>
  );
}
