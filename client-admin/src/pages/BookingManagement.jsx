import React, { useMemo, useState } from 'react';
import './BookingManagement.css';

const initialBookings = [
  { id: 'BK-2048', customer: 'Nimal Perera', initials: 'NP', route: 'Colombo → Kandy', vehicle: 'Toyota HiAce · WP-CA 4521', date: '2026-11-14', time: '08:30 AM', passengers: 12, amount: 18500, status: 'Confirmed' },
  { id: 'BK-2047', customer: 'Ishara Fernando', initials: 'IF', route: 'Galle → Colombo', vehicle: 'Nissan Caravan · WP-NA 9012', date: '2026-11-14', time: '09:15 AM', passengers: 8, amount: 14200, status: 'Pending' },
  { id: 'BK-2046', customer: 'Kasun Silva', initials: 'KS', route: 'Colombo → Ella', vehicle: 'Toyota Coaster · SP-LB 7823', date: '2026-11-15', time: '06:00 AM', passengers: 22, amount: 32000, status: 'Confirmed' },
  { id: 'BK-2045', customer: 'Dulani Jayasuriya', initials: 'DJ', route: 'Negombo → Sigiriya', vehicle: 'Mitsubishi Rosa · WP-PB 1120', date: '2026-11-15', time: '07:45 AM', passengers: 18, amount: 27500, status: 'Cancelled' },
  { id: 'BK-2044', customer: 'Ravindu Senanayake', initials: 'RS', route: 'Kandy → Nuwara Eliya', vehicle: 'Toyota HiAce · CP-PA 6418', date: '2026-11-16', time: '10:00 AM', passengers: 10, amount: 16800, status: 'Confirmed' },
  { id: 'BK-2043', customer: 'Amaya Wickramasinghe', initials: 'AW', route: 'Colombo → Trincomalee', vehicle: 'Nissan Caravan · WP-KA 3205', date: '2026-11-16', time: '05:30 AM', passengers: 9, amount: 24000, status: 'Pending' },
];

const money = (amount) => `Rs. ${amount.toLocaleString('en-LK')}`;

function BookingManagement() {
  const [bookings, setBookings] = useState(initialBookings);
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All bookings');
  const [notice, setNotice] = useState('');

  const filteredBookings = useMemo(() => bookings.filter((booking) => {
    const searchText = `${booking.id} ${booking.customer} ${booking.route} ${booking.vehicle}`.toLowerCase();
    return searchText.includes(query.toLowerCase()) && (statusFilter === 'All bookings' || booking.status === statusFilter);
  }), [bookings, query, statusFilter]);

  const updateStatus = (id, status) => {
    setBookings((current) => current.map((booking) => booking.id === id ? { ...booking, status } : booking));
    setNotice(`${id} marked as ${status.toLowerCase()}.`);
    window.setTimeout(() => setNotice(''), 2800);
  };

  const todayBookings = bookings.filter((booking) => booking.date === '2026-11-14').length;
  const pendingBookings = bookings.filter((booking) => booking.status === 'Pending').length;
  const confirmedRevenue = bookings.filter((booking) => booking.status === 'Confirmed').reduce((total, booking) => total + booking.amount, 0);

  return (
    <main className="booking-page">
      <aside className="booking-sidebar">
        <a className="brand" href="#dashboard" aria-label="Fleetway home">
          <span className="brand-mark">F</span><span>fleetway<span className="brand-dot">.</span></span>
        </a>
        <div className="workspace-label">WORKSPACE</div>
        <nav className="side-nav" aria-label="Main navigation">
          <a href="#overview" className="side-link"><span className="nav-icon">▦</span> Overview</a>
          <a href="#bookings" className="side-link active" aria-current="page"><span className="nav-icon">▤</span> Bookings <span className="nav-count">6</span></a>
          <a href="#fleet" className="side-link"><span className="nav-icon">▱</span> Fleet</a>
          <a href="#customers" className="side-link"><span className="nav-icon">♙</span> Customers</a>
          <a href="#reports" className="side-link"><span className="nav-icon">▥</span> Reports</a>
        </nav>
        <div className="sidebar-bottom">
          <a href="#settings" className="side-link"><span className="nav-icon">⚙</span> Settings</a>
          <div className="admin-card"><div className="admin-avatar">AD</div><div><strong>Admin account</strong><span>Fleet manager</span></div><span className="admin-more">···</span></div>
        </div>
      </aside>

      <section className="booking-content" id="bookings">
        <header className="topbar">
          <div className="breadcrumbs">Workspace <span>/</span> <strong>Bookings</strong></div>
          <div className="topbar-actions"><button className="icon-button" aria-label="Notifications">♧<i /></button><div className="topbar-avatar">AD</div></div>
        </header>

        <div className="page-inner">
          <div className="page-heading">
            <div><p className="eyebrow">OPERATIONS</p><h1>Booking management</h1><p className="page-subtitle">Track, manage, and organize all your transport bookings.</p></div>
            <button className="primary-button" onClick={() => setNotice('New booking creation will be available when connected to your booking service.')}><span>＋</span> New booking</button>
          </div>

          {notice && <div className="notice" role="status">{notice}</div>}

          <section className="stats-grid" aria-label="Booking summary">
            <article className="stat-card"><div className="stat-top"><span>Total bookings</span><span className="stat-icon indigo">▤</span></div><div className="stat-value">{bookings.length}<span className="stat-trend">↑ 12.5%</span></div><div className="stat-caption">Compared to last month</div></article>
            <article className="stat-card"><div className="stat-top"><span>Today’s bookings</span><span className="stat-icon blue">◷</span></div><div className="stat-value">{todayBookings}<span className="stat-trend">↑ 8.2%</span></div><div className="stat-caption">Scheduled for today</div></article>
            <article className="stat-card"><div className="stat-top"><span>Pending approval</span><span className="stat-icon amber">◷</span></div><div className="stat-value">{pendingBookings}<span className="stat-attention">Needs attention</span></div><div className="stat-caption">Awaiting confirmation</div></article>
            <article className="stat-card"><div className="stat-top"><span>Confirmed revenue</span><span className="stat-icon green">↗</span></div><div className="stat-value revenue">{money(confirmedRevenue)}</div><div className="stat-caption">From confirmed bookings</div></article>
          </section>

          <section className="bookings-panel">
            <div className="panel-heading"><div><h2>All bookings</h2><p>Review and manage your transport reservations.</p></div><button className="export-button" onClick={() => setNotice('Export is not connected yet.')}><span>↓</span> Export</button></div>
            <div className="table-toolbar">
              <label className="search-box"><span aria-hidden="true">⌕</span><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search bookings..." aria-label="Search bookings" /></label>
              <div className="toolbar-filters"><label className="select-wrap"><span className="sr-only">Filter by booking status</span><select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}><option>All bookings</option><option>Confirmed</option><option>Pending</option><option>Cancelled</option></select></label><button className="filter-button" onClick={() => setNotice('Showing bookings for all dates.')}><span>☷</span> Filter</button></div>
            </div>

            <div className="table-scroll"><table className="booking-table"><thead><tr><th>BOOKING ID</th><th>CUSTOMER</th><th>ROUTE &amp; VEHICLE</th><th>TRAVEL DATE</th><th>PASSENGERS</th><th>AMOUNT</th><th>STATUS</th><th><span className="sr-only">Actions</span></th></tr></thead>
              <tbody>{filteredBookings.map((booking) => <tr key={booking.id}>
                <td><span className="booking-id">{booking.id}</span></td>
                <td><div className="customer-cell"><span className="customer-avatar">{booking.initials}</span><span className="customer-name">{booking.customer}</span></div></td>
                <td><div className="route-cell"><strong>{booking.route}</strong><span>{booking.vehicle}</span></div></td>
                <td><div className="date-cell"><strong>{new Date(`${booking.date}T12:00:00`).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}</strong><span>{booking.time}</span></div></td>
                <td>{booking.passengers} <span className="passenger-label">guests</span></td>
                <td className="amount-cell">{money(booking.amount)}</td>
                <td><span className={`status-badge ${booking.status.toLowerCase()}`}><i />{booking.status}</span></td>
                <td><details className="row-actions"><summary aria-label={`Actions for ${booking.id}`}>···</summary><div className="action-menu">{booking.status !== 'Confirmed' && <button onClick={() => updateStatus(booking.id, 'Confirmed')}>Confirm booking</button>}{booking.status !== 'Pending' && <button onClick={() => updateStatus(booking.id, 'Pending')}>Mark as pending</button>}{booking.status !== 'Cancelled' && <button className="danger-action" onClick={() => updateStatus(booking.id, 'Cancelled')}>Cancel booking</button>}</div></details></td>
              </tr>)}</tbody>
            </table></div>

            {filteredBookings.length === 0 && <div className="empty-state"><span>⌕</span><strong>No bookings found</strong><p>Try changing your search or status filter.</p></div>}
            <footer className="table-footer"><span>Showing <strong>{filteredBookings.length ? 1 : 0}–{filteredBookings.length}</strong> of <strong>{filteredBookings.length}</strong> bookings</span><div className="pagination"><button disabled aria-label="Previous page">‹</button><button className="current-page" aria-current="page">1</button><button disabled aria-label="Next page">›</button></div></footer>
          </section>
          <p className="demo-note">Sample dashboard data · Connect your booking API to display live reservations.</p>
        </div>
      </section>
    </main>
  );
}

export default BookingManagement;
