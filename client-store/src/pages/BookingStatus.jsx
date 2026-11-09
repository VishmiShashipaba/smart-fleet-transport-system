import { useState, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useBookings } from '../context/BookingContext';
import Navbar from '../components/Navbar';
import {
  HiOutlineMagnifyingGlass,
  HiOutlineArrowUp,
  HiOutlineChevronLeft,
  HiOutlineChevronRight,
  HiOutlineEye,
  HiOutlinePencilSquare,
  HiOutlineTruck,
  HiOutlineMapPin,
  HiOutlineXMark,
  HiOutlineClock,
  HiOutlineCheckCircle,
} from 'react-icons/hi2';

export default function BookingStatus() {
  const navigate = useNavigate();
  const { bookings } = useBookings();

  // Search & Filter state
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [timeFilter, setTimeFilter] = useState('This week');
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedBookingForModal, setSelectedBookingForModal] = useState(null);

  // Status Metrics Calculation
  const metrics = useMemo(() => {
    return {
      total: bookings.length,
      waiting: bookings.filter((b) => b.status === 'Waiting for Approval').length,
      confirmed: bookings.filter((b) => b.status === 'Confirmed').length,
      onTheWay: bookings.filter((b) => b.status === 'On the Way').length,
    };
  }, [bookings]);

  // Filtered Bookings
  const filteredBookings = useMemo(() => {
    return bookings.filter((b) => {
      const matchSearch =
        searchQuery.trim() === '' ||
        b.bookingNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
        b.route.toLowerCase().includes(searchQuery.toLowerCase()) ||
        b.destination.toLowerCase().includes(searchQuery.toLowerCase()) ||
        b.destinationStore.toLowerCase().includes(searchQuery.toLowerCase()) ||
        b.requestedBy.toLowerCase().includes(searchQuery.toLowerCase());

      const matchStatus =
        statusFilter === 'All' || b.status === statusFilter;

      return matchSearch && matchStatus;
    });
  }, [bookings, searchQuery, statusFilter]);

  // Pagination (7 per page as shown in PDF "Showing 1–7 of 14 bookings")
  const pageSize = 7;
  const totalPages = Math.ceil(filteredBookings.length / pageSize) || 1;
  const paginatedBookings = filteredBookings.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  const getStatusBadge = (status) => {
    switch (status) {
      case 'Waiting for Approval':
        return (
          <span className="inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-semibold bg-amber-50 text-amber-800 border border-amber-200/80">
            Waiting for Approval
          </span>
        );
      case 'Confirmed':
        return (
          <span className="inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200/80">
            Confirmed
          </span>
        );
      case 'On the Way':
        return (
          <span className="inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-semibold bg-blue-50 text-blue-700 border border-blue-200/80">
            On the Way
          </span>
        );
      case 'Needs Vehicle':
        return (
          <span className="inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-semibold bg-orange-50 text-orange-800 border border-orange-200/80">
            Needs Vehicle
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-semibold bg-gray-100 text-gray-700">
            {status}
          </span>
        );
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      <Navbar
        breadcrumb="OPERATIONS / BOOKINGS"
        title="Booking Status & Tracking"
        subtitle="Track your transportation requests and check vehicle status."
        showNewBookingButton={true}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-8 py-8 space-y-7">
        {/* ─── 4 Top Metrics Cards ────────────────────────────────────── */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {/* 1. TOTAL BOOKINGS */}
          <div className="bg-white rounded-xl border border-gray-200/90 p-5 shadow-sm">
            <p className="text-[11px] font-bold uppercase tracking-wider text-gray-400">
              Total Bookings
            </p>
            <div className="mt-2 flex items-baseline justify-between">
              <span className="text-3xl font-black text-gray-900 tracking-tight">
                {metrics.total}
              </span>
              <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200/60 px-2 py-0.5 rounded-full">
                <HiOutlineArrowUp className="w-3 h-3 text-emerald-600 stroke-[3]" />
                12% today
              </span>
            </div>
          </div>

          {/* 2. WAITING FOR APPROVAL */}
          <div className="bg-white rounded-xl border border-gray-200/90 p-5 shadow-sm">
            <p className="text-[11px] font-bold uppercase tracking-wider text-gray-400">
              Waiting for Approval
            </p>
            <div className="mt-2 flex items-baseline justify-between">
              <span className="text-3xl font-black text-gray-900 tracking-tight">
                {metrics.waiting}
              </span>
              <span className="text-[11px] font-bold text-amber-700 bg-amber-50 border border-amber-200/70 px-2.5 py-0.5 rounded-full">
                Needs review
              </span>
            </div>
          </div>

          {/* 3. CONFIRMED & READY */}
          <div className="bg-white rounded-xl border border-gray-200/90 p-5 shadow-sm">
            <p className="text-[11px] font-bold uppercase tracking-wider text-gray-400">
              Confirmed & Ready
            </p>
            <div className="mt-2 flex items-baseline justify-between">
              <span className="text-3xl font-black text-gray-900 tracking-tight">
                {metrics.confirmed}
              </span>
              <span className="text-[11px] font-bold text-blue-700 bg-blue-50 border border-blue-200/70 px-2.5 py-0.5 rounded-full">
                Ready to dispatch
              </span>
            </div>
          </div>

          {/* 4. ON THE WAY */}
          <div className="bg-white rounded-xl border border-gray-200/90 p-5 shadow-sm">
            <p className="text-[11px] font-bold uppercase tracking-wider text-gray-400">
              On the Way
            </p>
            <div className="mt-2 flex items-baseline justify-between">
              <span className="text-3xl font-black text-gray-900 tracking-tight">
                {metrics.onTheWay}
              </span>
              <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200/70 px-2.5 py-0.5 rounded-full">
                Active in transit
              </span>
            </div>
          </div>
        </div>

        {/* ─── Main Table Card: All Bookings ─────────────────────────── */}
        <div className="bg-white rounded-xl border border-gray-200/90 shadow-sm overflow-hidden">
          {/* Table Toolbar */}
          <div className="p-5 sm:px-6 border-b border-gray-200/80 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h2 className="text-base font-bold text-gray-900">All bookings</h2>
              <p className="text-xs text-gray-400 mt-0.5">
                {bookings.length} requests across Colombo Central, Kandy and Galle
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {/* Search */}
              <div className="relative w-full sm:w-64">
                <HiOutlineMagnifyingGlass className="w-4 h-4 text-gray-400 absolute left-3 top-2.5" />
                <input
                  type="text"
                  placeholder="Search booking ID or store..."
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setCurrentPage(1);
                  }}
                  className="w-full bg-gray-50 border border-gray-200 rounded-lg pl-9 pr-3 py-1.5 text-xs text-gray-900 placeholder-gray-400 focus:outline-none focus:border-brand-900 focus:bg-white transition"
                />
              </div>

              {/* Status Filter */}
              <select
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value);
                  setCurrentPage(1);
                }}
                className="bg-white border border-gray-200 rounded-lg px-3 py-1.5 text-xs font-semibold text-gray-700 focus:outline-none focus:border-brand-900 transition"
              >
                <option value="All">Status: All</option>
                <option value="Waiting for Approval">Waiting for Approval</option>
                <option value="Confirmed">Confirmed</option>
                <option value="On the Way">On the Way</option>
                <option value="Needs Vehicle">Needs Vehicle</option>
              </select>

              {/* Time Range Filter */}
              <select
                value={timeFilter}
                onChange={(e) => setTimeFilter(e.target.value)}
                className="bg-white border border-gray-200 rounded-lg px-3 py-1.5 text-xs font-semibold text-gray-700 focus:outline-none focus:border-brand-900 transition"
              >
                <option value="This week">This week</option>
                <option value="Today">Today</option>
                <option value="This month">This month</option>
              </select>
            </div>
          </div>

          {/* Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-gray-200/80 bg-gray-50/60 text-[11px] font-bold text-gray-400 uppercase tracking-wider">
                  <th className="py-3.5 px-6">Booking / Route</th>
                  <th className="py-3.5 px-6">Destination Store</th>
                  <th className="py-3.5 px-6">Requested By</th>
                  <th className="py-3.5 px-6">Scheduled Time</th>
                  <th className="py-3.5 px-6">Vehicle</th>
                  <th className="py-3.5 px-6">Status</th>
                  <th className="py-3.5 px-6 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 text-xs">
                {paginatedBookings.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-12 text-center text-gray-400 text-xs">
                      No bookings matching the current filters.
                    </td>
                  </tr>
                ) : (
                  paginatedBookings.map((b) => (
                    <tr
                      key={b.id}
                      className="hover:bg-gray-50/70 transition-colors duration-100"
                    >
                      {/* Booking / Route */}
                      <td className="py-3.5 px-6">
                        <span className="font-bold text-gray-900 block">{b.bookingNumber}</span>
                        <span className="text-[11px] text-gray-500 font-medium">{b.route}</span>
                      </td>

                      {/* Destination Store */}
                      <td className="py-3.5 px-6 font-medium text-gray-800">
                        {b.destinationStore}
                      </td>

                      {/* Requested By */}
                      <td className="py-3.5 px-6 text-gray-600 font-medium">
                        {b.requestedBy}
                      </td>

                      {/* Scheduled Time */}
                      <td className="py-3.5 px-6 text-gray-600">
                        {b.scheduledTime}
                      </td>

                      {/* Vehicle */}
                      <td className="py-3.5 px-6">
                        {b.vehicle === 'Not assigned' ? (
                          <span className="text-gray-400 italic text-[11px]">Not assigned</span>
                        ) : (
                          <span className="font-semibold text-gray-900 font-mono text-[11px]">
                            {b.vehicle}
                          </span>
                        )}
                      </td>

                      {/* Status */}
                      <td className="py-3.5 px-6">
                        {getStatusBadge(b.status)}
                      </td>

                      {/* Action */}
                      <td className="py-3.5 px-6 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => setSelectedBookingForModal(b)}
                            title="View Booking Details"
                            className="p-1.5 text-gray-400 hover:text-brand-900 hover:bg-gray-100 rounded-md transition"
                          >
                            <HiOutlineEye className="w-4 h-4" />
                          </button>

                          {b.status === 'Waiting for Approval' && (
                            <button
                              onClick={() => navigate(`/bookings/${b.id}/edit`)}
                              title="Edit Booking"
                              className="p-1.5 text-gray-400 hover:text-amber-700 hover:bg-amber-50 rounded-md transition"
                            >
                              <HiOutlinePencilSquare className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Table Pagination Footer */}
          <div className="p-4 sm:px-6 border-t border-gray-100 flex items-center justify-between text-xs text-gray-500">
            <div>
              Showing {filteredBookings.length > 0 ? (currentPage - 1) * pageSize + 1 : 0}–
              {Math.min(currentPage * pageSize, filteredBookings.length)} of {filteredBookings.length} bookings
            </div>

            <div className="flex items-center gap-1.5">
              <button
                onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
                disabled={currentPage === 1}
                className="p-1.5 rounded border border-gray-200 text-gray-500 hover:bg-gray-50 disabled:opacity-30 disabled:cursor-not-allowed"
              >
                <HiOutlineChevronLeft className="w-3.5 h-3.5" />
              </button>

              {Array.from({ length: totalPages }, (_, i) => i + 1).map((pg) => (
                <button
                  key={pg}
                  onClick={() => setCurrentPage(pg)}
                  className={`w-7 h-7 rounded text-xs font-semibold transition ${
                    currentPage === pg
                      ? 'bg-[#0F2B34] text-white shadow-sm'
                      : 'border border-gray-200 text-gray-600 hover:bg-gray-50'
                  }`}
                >
                  {pg}
                </button>
              ))}

              <button
                onClick={() => setCurrentPage((p) => Math.min(p + 1, totalPages))}
                disabled={currentPage === totalPages}
                className="p-1.5 rounded border border-gray-200 text-gray-500 hover:bg-gray-50 disabled:opacity-30 disabled:cursor-not-allowed"
              >
                <HiOutlineChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* ─── Bottom Section: LIVE TRIP UPDATE ────────────────────────── */}
        <div className="bg-white rounded-xl border border-gray-200/90 shadow-sm p-6 sm:p-7">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-blue-50 text-blue-700 border border-blue-200/70 uppercase tracking-wider">
                  <span className="w-1.5 h-1.5 rounded-full bg-blue-600 animate-pulse" />
                  Live Trip Update
                </span>
                <span className="text-sm font-bold text-gray-900">Current Trip Location</span>
              </div>
              <p className="text-xs text-gray-500">
                Vehicle <strong className="text-gray-900 font-semibold font-mono">WP CAA 1942</strong> is on the way to Colombo. Expected arrival: <strong className="text-gray-900 font-semibold">02:15 PM</strong>.
              </p>
            </div>

            <div className="text-xs font-mono font-bold text-gray-500 bg-gray-50 px-3 py-1.5 rounded-lg border border-gray-200 self-start sm:self-auto">
              Trip ID: <span className="text-brand-900">BK-1046</span>
            </div>
          </div>

          {/* Route Progression Timeline */}
          <div className="py-4 px-2 sm:px-6">
            <div className="relative">
              {/* Connecting line */}
              <div className="absolute top-4 left-6 right-6 h-0.5 bg-gray-200" />
              <div className="absolute top-4 left-6 w-1/2 h-0.5 bg-blue-600" />

              <div className="relative flex justify-between items-start">
                {/* Point 1: Origin */}
                <div className="flex flex-col items-start text-left">
                  <div className="w-8 h-8 rounded-full bg-emerald-50 border-2 border-emerald-500 text-emerald-600 flex items-center justify-center font-bold text-xs bg-white shadow-sm">
                    <HiOutlineCheckCircle className="w-4 h-4" />
                  </div>
                  <span className="text-xs font-bold text-gray-900 mt-2">Kandy</span>
                  <span className="text-[10px] text-gray-400 font-medium">(Origin)</span>
                </div>

                {/* Point 2: Active waypoint */}
                <div className="flex flex-col items-center text-center">
                  <div className="relative">
                    <div className="w-9 h-9 rounded-full bg-blue-600 text-white flex items-center justify-center shadow-md">
                      <HiOutlineTruck className="w-4 h-4" />
                    </div>
                    <span className="absolute -top-1 -right-1 w-3 h-3 rounded-full bg-emerald-400 border-2 border-white animate-ping" />
                  </div>
                  <span className="text-xs font-bold text-blue-900 mt-1.5">Near Warakapola</span>
                  <span className="text-[10px] text-blue-600 font-medium">In Transit · 52 km/h</span>
                </div>

                {/* Point 3: Destination */}
                <div className="flex flex-col items-end text-right">
                  <div className="w-8 h-8 rounded-full border-2 border-gray-300 text-gray-400 flex items-center justify-center font-bold text-xs bg-white">
                    <HiOutlineMapPin className="w-4 h-4" />
                  </div>
                  <span className="text-xs font-bold text-gray-900 mt-2">Colombo Central</span>
                  <span className="text-[10px] text-gray-400 font-medium">Dock ETA 02:15 PM</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ─── Quick View Modal ────────────────────────────────────────── */}
      {selectedBookingForModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full p-6 space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-gray-100">
              <div>
                <h3 className="text-lg font-bold text-gray-900">
                  {selectedBookingForModal.bookingNumber} Details
                </h3>
                <p className="text-xs text-gray-500">{selectedBookingForModal.route}</p>
              </div>
              <button
                onClick={() => setSelectedBookingForModal(null)}
                className="p-1 rounded-md text-gray-400 hover:text-gray-600"
              >
                <HiOutlineXMark className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div className="flex justify-between py-1 border-b border-gray-50">
                <span className="text-gray-400">Status</span>
                <span>{getStatusBadge(selectedBookingForModal.status)}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-gray-50">
                <span className="text-gray-400">Origin Store</span>
                <span className="font-semibold text-gray-900">{selectedBookingForModal.origin}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-gray-50">
                <span className="text-gray-400">Destination</span>
                <span className="font-semibold text-gray-900">{selectedBookingForModal.destination}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-gray-50">
                <span className="text-gray-400">Requested By</span>
                <span className="font-semibold text-gray-900">{selectedBookingForModal.requestedBy}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-gray-50">
                <span className="text-gray-400">Scheduled Time / Slot</span>
                <span className="font-semibold text-gray-900">
                  {selectedBookingForModal.scheduledTime} ({selectedBookingForModal.slot || 'Bay 2'})
                </span>
              </div>
              <div className="flex justify-between py-1 border-b border-gray-50">
                <span className="text-gray-400">Assigned Vehicle</span>
                <span className="font-semibold text-gray-900 font-mono">
                  {selectedBookingForModal.vehicle}
                </span>
              </div>

              {selectedBookingForModal.items && selectedBookingForModal.items.length > 0 && (
                <div className="pt-2">
                  <span className="font-bold text-gray-700 block mb-1">Cargo Items:</span>
                  <div className="bg-gray-50 rounded-lg p-2.5 space-y-1">
                    {selectedBookingForModal.items.map((it, idx) => (
                      <div key={idx} className="flex justify-between text-[11px]">
                        <span className="text-gray-600">{it.name}</span>
                        <span className="font-bold text-gray-900">{it.quantity} {it.unit}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {selectedBookingForModal.notes && (
                <div className="pt-1">
                  <span className="font-bold text-gray-700 block mb-0.5">Special Instructions:</span>
                  <p className="text-gray-500 italic bg-gray-50 p-2 rounded text-[11px]">
                    "{selectedBookingForModal.notes}"
                  </p>
                </div>
              )}
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-gray-100">
              {selectedBookingForModal.status === 'Waiting for Approval' && (
                <button
                  onClick={() => {
                    navigate(`/bookings/${selectedBookingForModal.id}/edit`);
                  }}
                  className="bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold px-4 py-2 rounded-lg transition"
                >
                  Edit Booking
                </button>
              )}
              <button
                onClick={() => setSelectedBookingForModal(null)}
                className="bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-semibold px-4 py-2 rounded-lg transition"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
