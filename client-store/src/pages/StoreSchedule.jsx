import React, { useState } from 'react';

const bays = [
  {
    name: 'Bay 1',
    type: 'Large Trucks & Heavy loads',
    state: 'Active',
    stateColor: '#16845b',
    slots: [
      ['08:00 - 09:30', 'WP CA 9024', 'Colombo Central', 'Completed', '#e9f8f0', '#16845b'],
      ['10:00 - 11:00', 'WP QA 542', 'Kandy Branch', 'Currently Loading', '#fff5df', '#b26b00'],
      ['01:00 - 02:00', 'TR-1043', 'Gampaha Branch', 'Inbound', '#eff0ff', '#5559b8'],
    ],
  },
  {
    name: 'Bay 2',
    type: 'Medium Trucks & Pickups',
    state: 'Truck waiting',
    stateColor: '#5559b8',
    slots: [
      ['09:00 - 10:30', 'QC-1047', 'Galle Delivery', 'At Gate', '#eff0ff', '#5559b8'],
      ['11:00 - 12:00', 'TR-1041', 'Kandy Branch', 'Available', '#e9f8f0', '#16845b'],
      ['02:00 - 03:00', 'WP CA 9024', 'Colombo Central', 'Reserved', '#fff5df', '#b26b00'],
    ],
  },
  {
    name: 'Bay 3',
    type: 'Small Vans & Parcels',
    state: 'Available',
    stateColor: '#16845b',
    slots: [
      ['08:30 - 09:30', 'SP 1045', 'Colombo Central', 'Completed', '#e9f8f0', '#16845b'],
      ['10:30 - 11:30', 'TR-1039', 'Kandy Branch', 'Reserved', '#fff5df', '#b26b00'],
      ['02:00 - 03:00', 'WP AP 7122', 'Galle Store', 'Available', '#e9f8f0', '#16845b'],
    ],
  },
];

const arrivals = [
  ['08:00 - 09:30', 'WP CA 4821 (BT Isuzu)', 'Colombo → Kandy Hub', 'Completed'],
  ['10:00 - 11:30', 'WP CA 9424 (T Prime Mover)', 'Colombo → Galle Store', 'Currently Loading'],
  ['09:00 - 10:30', 'TR-1047 (Caterpillar)', 'Galle Hub → Colombo', 'At Gate'],
  ['10:30 - 11:30', 'WP DA 7122 (Toyota Hiace)', 'Colombo → Local Retail Drop', 'Reserved'],
  ['01:00 PM - 02:30 PM', 'TR-1043 (Isuzu Rigid Truck)', 'Kandy Regional Depot → Colombo', 'Arriving Soon'],
];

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

export default function StoreSchedule() {
  const [day, setDay] = useState(0);
  const [search, setSearch] = useState('');
  const [showRequestForm, setShowRequestForm] = useState(false);
  const [requestSubmitted, setRequestSubmitted] = useState(false);
  const [request, setRequest] = useState({ vehicle: '', slot: '' });

  const dateLabel = day === -1
    ? 'Tuesday, 03 November 2026'
    : day === 1
      ? 'Thursday, 05 November 2026'
      : 'Wednesday, 04 November 2026';
  const visibleArrivals = arrivals.filter(([, vehicle, route]) =>
    `${vehicle} ${route}`.toLowerCase().includes(search.toLowerCase()),
  );
  const submitRequest = (event) => {
    event.preventDefault();
    if (!request.vehicle || !request.slot) return;
    setRequestSubmitted(true);
    setShowRequestForm(false);
  };

  return (
    <div style={styles.page}>
      <aside style={styles.sidebar}>
        <div style={{ padding: '20px 18px', borderBottom: '1px solid #174b52' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span style={{ width: 30, height: 30, display: 'grid', placeItems: 'center', borderRadius: 7, background: '#f7ab4c', color: '#4d2a0a', fontWeight: 800 }}>M</span>
            <div><strong style={{ display: 'block', color: '#fff', fontSize: 12 }}>Smart Fleet and Store</strong><small style={{ color: '#7fc7c8', fontSize: 8, letterSpacing: 1 }}>STORE OPERATIONS</small></div>
          </div>
        </div>
        <div style={{ padding: 14 }}>
          <div style={{ padding: '11px 12px', borderRadius: 7, background: '#0c4851', marginBottom: 22 }}><strong style={{ display: 'block', color: '#fff', fontSize: 11 }}>Colombo Central</strong><small style={{ fontSize: 9 }}>Main logistics hub</small></div>
          <small style={{ display: 'block', padding: '0 10px 8px', color: '#6ec0c3', fontSize: 9, letterSpacing: 1.5, fontWeight: 700 }}>WORKSPACE</small>
          {['Store dashboard', 'Create booking', 'Booking status', 'Store schedule', 'Goods handover'].map((item) => (
            <button type="button" key={item} style={{ display: 'flex', width: '100%', gap: 10, alignItems: 'center', padding: '10px', border: 0, borderRadius: 7, background: item === 'Store schedule' ? '#1b5960' : 'transparent', color: item === 'Store schedule' ? '#fff' : '#b7c8ca', textAlign: 'left', fontSize: 11, cursor: 'pointer' }}>
              <span style={{ color: '#8acfd0' }}>▦</span>{item}
            </button>
          ))}
        </div>
        <div style={{ position: 'absolute', right: 0, bottom: 0, left: 0, display: 'flex', gap: 9, alignItems: 'center', padding: 14, background: '#0b424b', borderTop: '1px solid #174b52' }}>
          <span style={{ width: 29, height: 29, display: 'grid', placeItems: 'center', borderRadius: '50%', background: '#718187', color: '#fff', fontSize: 9, fontWeight: 700 }}>YW</span>
          <div><strong style={{ display: 'block', color: '#fff', fontSize: 10 }}>Yasith Weerasinghe</strong><small style={{ fontSize: 9 }}>Store manager</small></div>
        </div>
      </aside>

      <div style={styles.content}>
        <header style={styles.topbar}>
          <div><small style={{ display: 'block', color: '#87969a', fontSize: 9, fontWeight: 700, letterSpacing: 1 }}>WEDNESDAY, 04 NOVEMBER 2026</small><strong style={{ fontSize: 13 }}>Colombo Central · Store Portal Workspace</strong></div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 15 }}><input aria-label="Search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search bookings, items, vehicles..." style={{ width: 235, padding: '9px 12px', border: '1px solid #dfe7e8', borderRadius: 7, fontSize: 10 }} /><span style={{ color: '#718187', fontSize: 18 }}>♧</span><span style={{ width: 29, height: 29, display: 'grid', placeItems: 'center', borderRadius: '50%', background: '#f7ab4c', color: '#4d2a0a', fontSize: 9, fontWeight: 700 }}>YW</span></div>
        </header>

        <main style={styles.main}>
          <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
            <div><small style={{ color: '#718187', fontSize: 9, fontWeight: 700, letterSpacing: 1 }}>OPERATIONS / STORE SCHEDULE</small><h1 style={{ margin: '8px 0 4px', color: '#172d33', fontSize: 25 }}>Store loading schedule</h1><p style={{ ...styles.muted, margin: 0, fontSize: 11 }}>See when trucks are arriving and ensure loading by date.</p></div>
            <button type="button" onClick={() => setShowRequestForm((visible) => !visible)} style={{ padding: '10px 14px', border: 0, borderRadius: 7, background: '#07353d', color: '#fff', fontSize: 10, fontWeight: 700, cursor: 'pointer' }}>{showRequestForm ? 'Close request' : requestSubmitted ? 'Slot requested' : '+ Book a loading slot'}</button>
          </div>

          {showRequestForm && <form onSubmit={submitRequest} style={{ ...styles.card, display: 'grid', gridTemplateColumns: '1fr 1fr auto', gap: 10, marginTop: 14, padding: 14 }}><label style={{ ...styles.muted, fontSize: 10, fontWeight: 700 }}>Vehicle<input required value={request.vehicle} onChange={(event) => setRequest({ ...request, vehicle: event.target.value })} placeholder="Vehicle registration" style={{ display: 'block', width: '100%', boxSizing: 'border-box', marginTop: 5, padding: 8, border: '1px solid #dfe7e8', borderRadius: 5, fontSize: 10 }} /></label><label style={{ ...styles.muted, fontSize: 10, fontWeight: 700 }}>Preferred slot<select required value={request.slot} onChange={(event) => setRequest({ ...request, slot: event.target.value })} style={{ display: 'block', width: '100%', boxSizing: 'border-box', marginTop: 5, padding: 8, border: '1px solid #dfe7e8', borderRadius: 5, background: '#fff', fontSize: 10 }}><option value="">Select a slot</option><option>08:00 - 09:30</option><option>10:00 - 11:30</option><option>01:00 - 02:30</option></select></label><button type="submit" style={{ alignSelf: 'end', padding: '9px 12px', border: 0, borderRadius: 5, background: '#16845b', color: '#fff', fontSize: 10, fontWeight: 700, cursor: 'pointer' }}>Request slot</button></form>}

          <section style={{ ...styles.card, display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 22, padding: '12px 14px' }}>
            <button type="button" onClick={() => setDay(day - 1)} style={{ border: '1px solid #dfe7e8', borderRadius: 5, background: '#fff', color: '#718187', cursor: 'pointer' }}>‹</button>
            <div style={{ textAlign: 'center' }}><strong style={{ display: 'block', fontSize: 11 }}>{day === 0 ? `Today, ${dateLabel}` : dateLabel}</strong><small style={{ ...styles.muted, fontSize: 9 }}>Colombo Central · 3 bays active</small></div>
            <button type="button" onClick={() => setDay(day + 1)} style={{ border: '1px solid #dfe7e8', borderRadius: 5, background: '#fff', color: '#718187', cursor: 'pointer' }}>›</button>
          </section>

          <section style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 14, marginTop: 16 }}>
            {bays.map((bay) => <article key={bay.name} style={{ ...styles.card, padding: 13 }}><div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #edf1f1', paddingBottom: 12 }}><div><strong style={{ display: 'block', fontSize: 12 }}>{bay.name}</strong><small style={{ ...styles.muted, fontSize: 9 }}>{bay.type}</small></div><Badge color={bay.stateColor} background={`${bay.stateColor}18`}>{bay.state}</Badge></div><div style={{ marginTop: 10 }}>{bay.slots.map(([time, vehicle, route, state, background, color]) => <div key={`${time}-${vehicle}`} style={{ padding: 9, marginBottom: 8, border: '1px solid #edf1f1', borderRadius: 6 }}><div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}><small style={{ ...styles.muted, fontSize: 9 }}>{time}</small><Badge color={color} background={background}>{state}</Badge></div><strong style={{ display: 'block', marginTop: 8, fontSize: 10 }}>{vehicle}</strong><small style={{ ...styles.muted, display: 'block', marginTop: 4, fontSize: 9 }}>{route}</small></div>)}</div></article>)}
          </section>

          <section style={{ ...styles.card, marginTop: 18, overflow: 'hidden' }}><div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '13px 15px', borderBottom: '1px solid #edf1f1' }}><div><strong style={{ display: 'block', fontSize: 12 }}>Upcoming truck arrivals today</strong><small style={{ ...styles.muted, display: 'block', marginTop: 4, fontSize: 9 }}>Simple timeline of scheduled vehicles arriving at the loading docks.</small></div><small style={{ ...styles.muted, fontSize: 9 }}>{visibleArrivals.length} movements total</small></div>{visibleArrivals.length ? visibleArrivals.map(([time, vehicle, route, state]) => <div key={vehicle} style={{ display: 'grid', gridTemplateColumns: '125px 1.2fr 1.3fr 120px', gap: 14, alignItems: 'center', padding: '11px 15px', borderBottom: '1px solid #edf1f1', fontSize: 9 }}><strong style={styles.muted}>{time}</strong><strong>{vehicle}</strong><span style={styles.muted}>{route}</span><Badge color="#16845b" background="#e9f8f0">{state}</Badge></div>) : <p style={{ margin: 0, padding: 16, ...styles.muted, fontSize: 10 }}>No arrivals match your search.</p>}</section>
        </main>
      </div>
    </div>
  );
}
