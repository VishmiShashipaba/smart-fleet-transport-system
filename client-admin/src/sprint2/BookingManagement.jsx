
import React, { useState, useMemo, useEffect, useCallback } from 'react';
import {
  Search, Filter, Plus, CheckCircle2, Clock,
  ArrowRight, Snowflake, X, RefreshCw
} from 'lucide-react';

import { SPRINT2_STORES } from './mockBookingsData';
import BookingFilters from './BookingFilters';
import BookingApprovalModal from './BookingApprovalModal';
import {
  getAllBookings,
  updateBooking
} from '../services/bookingService';

export default function BookingManagement() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [searchQuery, setSearchQuery] = useState('');

  const [statusFilter, setStatusFilter] = useState('ALL');
  const [originFilter, setOriginFilter] = useState('ALL');
  const [destinationFilter, setDestinationFilter] = useState('ALL');
  const [priorityFilter, setPriorityFilter] = useState('ALL');
  const [timeframeFilter, setTimeframeFilter] = useState('ALL');
  const [coldOnly, setColdOnly] = useState(false);
  const [isFilterPanelOpen, setIsFilterPanelOpen] = useState(false);

  const [selectedBookingForApproval, setSelectedBookingForApproval] =
    useState(null);

  const [toastMessage, setToastMessage] = useState(null);

  // Load actual bookings from MongoDB through backend API
  const fetchBookings = useCallback(async () => {
    try {
      setLoading(true);
      setError('');

      const response = await getAllBookings();

      const records = Array.isArray(response.data)
        ? response.data
        : [];

      const mappedBookings = records.map((booking) => {
        const id = booking._id;

        const originStoreDetails = SPRINT2_STORES.find(
          (store) =>
            store.name.toLowerCase() ===
            String(booking.store || '').toLowerCase()
        );

        const destinationStoreDetails = SPRINT2_STORES.find(
          (store) =>
            store.name.toLowerCase() ===
            String(booking.destination || '').toLowerCase()
        );

        const backendStatus = booking.status || 'Pending';

        let status = 'PENDING';

        switch (backendStatus) {
          case 'Approved':
          case 'Vehicle Assigned':
            status = 'CONFIRMED';
            break;

          case 'In Transit':
            status = 'IN_TRANSIT';
            break;

          case 'Completed':
            status = 'COMPLETED';
            break;

          case 'Rejected':
            status = 'REJECTED';
            break;

          default:
            status = 'PENDING';
        }

        const vehicle = booking.vehicle || 'Unassigned';

        return {
          id,
          bookingRef: `BK-${String(id).slice(-6).toUpperCase()}`,

          originStore: originStoreDetails?.id || booking.store || '',
          originName: booking.store || booking.pickupLocation || 'Unknown',

          destinationStore:
            destinationStoreDetails?.id || booking.destination || '',
          destinationName: booking.destination || 'Unknown',

          requestedBy: booking.requester || 'Unknown',

          pickupTime: `${booking.date || ''} ${booking.time || ''}`.trim(),
          requestedDate: booking.date || 'Not specified',
          timeSlot: booking.time || 'Not specified',

          assignedVehicle: vehicle,
          status,

          // These fields are not currently available in the backend schema.
          requiresColdStorage: false,
          items: [],
          priority: 'NORMAL',
          purpose: 'Transportation booking',

          totalWeightKg: 0,
          totalVolumeM3: 0,
          totalPallets: 0,

          requesterPhone: '',
          department: '',

          approvalDetails: null,

          // Keep original backend data for reference.
          backendData: booking
        };
      });

      setBookings(mappedBookings);
    } catch (err) {
      console.error('Failed to load bookings:', err);

      setError(
        err.response?.data?.message ||
        err.message ||
        'Unable to load bookings from the server.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchBookings();
  }, [fetchBookings]);

  const showToast = (message) => {
    setToastMessage(message);
    setTimeout(() => setToastMessage(null), 4000);
  };

  // Summary statistics
  const stats = useMemo(() => {
    const total = bookings.length;

    const awaitingApproval = bookings.filter(
      (b) => b.status === 'PENDING'
    ).length;

    const confirmed = bookings.filter(
      (b) => b.status === 'CONFIRMED'
    ).length;

    const unassigned = bookings.filter(
      (b) =>
        b.status !== 'REJECTED' &&
        b.status !== 'COMPLETED' &&
        b.assignedVehicle === 'Unassigned'
    ).length;

    return {
      total,
      awaitingApproval,
      confirmed,
      unassigned
    };
  }, [bookings]);

  // Date filtering helpers
  const matchesTimeframe = (booking) => {
    if (timeframeFilter === 'ALL') return true;

    if (!booking.backendData?.date) return false;

    const bookingDate = new Date(
      `${booking.backendData.date}T00:00:00`
    );

    if (Number.isNaN(bookingDate.getTime())) return false;

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const tomorrow = new Date(today);
    tomorrow.setDate(today.getDate() + 1);

    if (timeframeFilter === 'TODAY') {
      return bookingDate.getTime() === today.getTime();
    }

    if (timeframeFilter === 'TOMORROW') {
      return bookingDate.getTime() === tomorrow.getTime();
    }

    if (timeframeFilter === 'THIS_WEEK') {
      const startOfWeek = new Date(today);
      const day = today.getDay();

      startOfWeek.setDate(
        today.getDate() - (day === 0 ? 6 : day - 1)
      );

      const endOfWeek = new Date(startOfWeek);
      endOfWeek.setDate(startOfWeek.getDate() + 6);

      return bookingDate >= startOfWeek && bookingDate <= endOfWeek;
    }

    return true;
  };

  // Search and filters
  const filteredBookings = useMemo(() => {
    return bookings.filter((b) => {
      const q = searchQuery.toLowerCase().trim();

      if (q) {
        const searchableValues = [
          b.bookingRef,
          b.id,
          b.originName,
          b.destinationName,
          b.requestedBy,
          b.assignedVehicle,
          b.pickupTime
        ];

        const matchesSearch = searchableValues.some((value) =>
          String(value || '').toLowerCase().includes(q)
        );

        if (!matchesSearch) return false;
      }

      if (statusFilter !== 'ALL') {
        if (statusFilter === 'NEEDS_VEHICLE') {
          if (b.assignedVehicle !== 'Unassigned') return false;
        } else if (b.status !== statusFilter) {
          return false;
        }
      }

      if (
        originFilter !== 'ALL' &&
        b.originStore !== originFilter
      ) {
        return false;
      }

      if (
        destinationFilter !== 'ALL' &&
        b.destinationStore !== destinationFilter
      ) {
        return false;
      }

      if (priorityFilter !== 'ALL') {
        if (
          priorityFilter === 'URGENT_COLD' &&
          !b.requiresColdStorage
        ) {
          return false;
        }

        if (
          priorityFilter !== 'URGENT_COLD' &&
          b.priority !== priorityFilter
        ) {
          return false;
        }
      }

      if (!matchesTimeframe(b)) return false;

      if (coldOnly && !b.requiresColdStorage) return false;

      return true;
    });
  }, [
    bookings,
    searchQuery,
    statusFilter,
    originFilter,
    destinationFilter,
    priorityFilter,
    timeframeFilter,
    coldOnly
  ]);

  // Approve booking - update MongoDB
  const handleApproveBooking = async (bookingId, approvalData) => {
    try {
      const response = await updateBooking(bookingId, {
        status: 'Approved',
        vehicle: approvalData.assignedVehicle || 'Unassigned'
      });

      if (response.success) {
        await fetchBookings();

        showToast(
          `Booking ${bookingId} approved and vehicle allocated successfully!`
        );
      } else {
        throw new Error(response.message || 'Approval failed.');
      }
    } catch (err) {
      console.error('Booking approval failed:', err);

      showToast(
        err.response?.data?.message || 'Failed to approve booking.'
      );
    }
  };

  // Reject booking - update MongoDB
  const handleRejectBooking = async (bookingId, reason) => {
    try {
      const response = await updateBooking(bookingId, {
        status: 'Rejected'
      });

      if (response.success) {
        await fetchBookings();

        showToast(`Booking ${bookingId} rejected successfully.`);
      } else {
        throw new Error(response.message || 'Rejection failed.');
      }
    } catch (err) {
      console.error('Booking rejection failed:', err);

      showToast(
        err.response?.data?.message || 'Failed to reject booking.'
      );
    }
  };

  // Revision is not supported by the current backend schema.
  const handleRequestRevision = () => {
    showToast(
      'Revision requests are not yet supported by the backend.'
    );
  };

  const resetAllFilters = () => {
    setStatusFilter('ALL');
    setOriginFilter('ALL');
    setDestinationFilter('ALL');
    setPriorityFilter('ALL');
    setTimeframeFilter('ALL');
    setColdOnly(false);
    setSearchQuery('');
  };

  // Status badge
  const renderStatusPill = (booking) => {
    const styles = {
      CONFIRMED: 'bg-[#e8f5e9] text-[#2e7d32] border-[#c8e6c9]',
      PENDING: 'bg-[#fff3e0] text-[#e65100] border-[#ffe0b2]',
      IN_TRANSIT: 'bg-[#e3f2fd] text-[#1565c0] border-[#bbdefb]',
      COMPLETED: 'bg-emerald-100 text-emerald-800 border-emerald-200',
      REJECTED: 'bg-slate-200 text-slate-700 border-slate-300'
    };

    const labels = {
      CONFIRMED: 'Confirmed',
      PENDING: 'Pending',
      IN_TRANSIT: 'In transit',
      COMPLETED: 'Completed',
      REJECTED: 'Rejected'
    };

    if (
      booking.status === 'PENDING' &&
      booking.assignedVehicle === 'Unassigned'
    ) {
      return (
        <span className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full text-xs font-semibold bg-[#fff3e0] text-[#e65100] border border-[#ffe0b2]">
          <span className="w-1.5 h-1.5 rounded-full bg-[#e65100]" />
          Pending
        </span>
      );
    }

    return (
      <span
        className={`inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full text-xs font-semibold border ${
          styles[booking.status] || 'bg-slate-100 text-slate-700'
        }`}
      >
        <span className="w-1.5 h-1.5 rounded-full bg-current" />
        {labels[booking.status] || booking.status}
      </span>
    );
  };

  return (
    <div className="space-y-6">

      {/* Toast */}
      {toastMessage && (
        <div className="fixed top-20 right-8 z-50 p-4 rounded-xl bg-[#0f2b35] text-white shadow-xl flex items-center gap-3 text-xs font-semibold">
          <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
          <span>{toastMessage}</span>
          <button
            onClick={() => setToastMessage(null)}
            className="ml-2 text-slate-400 hover:text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="text-[10px] font-bold text-slate-400 tracking-wider uppercase font-mono">
            OPERATIONS / BOOKINGS
          </div>

          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight mt-0.5">
            Booking Management
          </h1>

          <p className="text-xs text-slate-500 mt-1">
            Review requests, track approval status and keep every store in sync.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={() => {
              const firstPending = bookings.find(
                (b) => b.status === 'PENDING'
              );

              if (firstPending) {
                setSelectedBookingForApproval(firstPending);
              } else {
                showToast('There are no pending bookings to review.');
              }
            }}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-bold rounded-xl text-[#0d2026] bg-amber-400 hover:bg-amber-500 shadow-xs"
          >
            <Clock className="w-4 h-4" />
            <span>Review Pending ({stats.awaitingApproval})</span>
          </button>

          <button
            onClick={fetchBookings}
            disabled={loading}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-bold rounded-xl text-white bg-[#0f2b35] hover:bg-[#091c23] disabled:opacity-50"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>
      </div>

      {/* Loading and Error */}
      {loading && (
        <div className="bg-white p-5 rounded-xl border border-slate-200 text-center text-sm text-slate-500">
          Loading bookings from server...
        </div>
      )}

      {error && (
        <div className="bg-rose-50 border border-rose-200 rounded-xl p-4 text-sm text-rose-700 flex items-center justify-between gap-3">
          <span>{error}</span>
          <button
            onClick={fetchBookings}
            className="font-bold underline shrink-0"
          >
            Retry
          </button>
        </div>
      )}

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">

        <div className="bg-white p-5 rounded-2xl border border-slate-200/70 shadow-xs">
          <div className="text-[11px] font-bold text-slate-400 tracking-wider uppercase mb-1">
            TOTAL BOOKINGS
          </div>
          <div className="text-3xl font-extrabold text-slate-900 font-mono mt-2">
            {String(stats.total).padStart(2, '0')}
          </div>
        </div>

        <div
          onClick={() =>
            setStatusFilter((prev) =>
              prev === 'PENDING' ? 'ALL' : 'PENDING'
            )
          }
          className={`p-5 rounded-2xl border transition-all cursor-pointer shadow-xs ${
            statusFilter === 'PENDING'
              ? 'bg-[#fff3e0]/40 border-amber-300 ring-1 ring-amber-300'
              : 'bg-white border-slate-200/70 hover:border-amber-300'
          }`}
        >
          <div className="text-[11px] font-bold text-slate-400 tracking-wider uppercase mb-1">
            AWAITING APPROVAL
          </div>
          <div className="text-3xl font-extrabold text-amber-600 font-mono mt-2">
            {String(stats.awaitingApproval).padStart(2, '0')}
          </div>
          <span className="text-[11px] font-semibold text-amber-700">
            Needs review
          </span>
        </div>

        <div
          onClick={() =>
            setStatusFilter((prev) =>
              prev === 'CONFIRMED' ? 'ALL' : 'CONFIRMED'
            )
          }
          className={`p-5 rounded-2xl border transition-all cursor-pointer shadow-xs ${
            statusFilter === 'CONFIRMED'
              ? 'bg-[#e8f5e9]/40 border-emerald-300 ring-1 ring-emerald-300'
              : 'bg-white border-slate-200/70 hover:border-emerald-300'
          }`}
        >
          <div className="text-[11px] font-bold text-slate-400 tracking-wider uppercase mb-1">
            CONFIRMED
          </div>
          <div className="text-3xl font-extrabold text-slate-900 font-mono mt-2">
            {String(stats.confirmed).padStart(2, '0')}
          </div>
          <span className="text-[11px] font-semibold text-emerald-600">
            Ready to dispatch
          </span>
        </div>

        <div
          onClick={() =>
            setStatusFilter((prev) =>
              prev === 'NEEDS_VEHICLE' ? 'ALL' : 'NEEDS_VEHICLE'
            )
          }
          className={`p-5 rounded-2xl border transition-all cursor-pointer shadow-xs ${
            statusFilter === 'NEEDS_VEHICLE'
              ? 'bg-[#ffebee]/40 border-rose-300 ring-1 ring-rose-300'
              : 'bg-white border-slate-200/70 hover:border-rose-300'
          }`}
        >
          <div className="text-[11px] font-bold text-slate-400 tracking-wider uppercase mb-1">
            UNASSIGNED
          </div>
          <div className="text-3xl font-extrabold text-rose-600 font-mono mt-2">
            {String(stats.unassigned).padStart(2, '0')}
          </div>
          <span className="text-[11px] font-semibold text-rose-600">
            Vehicles needed
          </span>
        </div>
      </div>

      {/* Filters */}
      <BookingFilters
        isOpen={isFilterPanelOpen}
        onClose={() => setIsFilterPanelOpen(false)}
        statusFilter={statusFilter}
        setStatusFilter={setStatusFilter}
        originFilter={originFilter}
        setOriginFilter={setOriginFilter}
        destinationFilter={destinationFilter}
        setDestinationFilter={setDestinationFilter}
        priorityFilter={priorityFilter}
        setPriorityFilter={setPriorityFilter}
        timeframeFilter={timeframeFilter}
        setTimeframeFilter={setTimeframeFilter}
        coldOnly={coldOnly}
        setColdOnly={setColdOnly}
        onResetFilters={resetAllFilters}
      />

      {/* Bookings Table */}
      <div className="bg-white rounded-2xl border border-slate-200/70 shadow-xs p-6 space-y-4">

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-extrabold text-slate-900 tracking-tight">
              All bookings
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              {filteredBookings.length} bookings loaded from the database
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />

              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search ID, route, requester"
                className="pl-8 pr-4 py-1.5 text-xs rounded-lg border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-1 focus:ring-teal-700 w-56"
              />

              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400"
                >
                  <X className="w-3 h-3" />
                </button>
              )}
            </div>

            <button
              onClick={() => setIsFilterPanelOpen(!isFilterPanelOpen)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg border flex items-center gap-1.5 ${
                isFilterPanelOpen
                  ? 'bg-[#1c3d4a] text-white border-[#1c3d4a]'
                  : 'bg-slate-50 text-slate-700 border-slate-200'
              }`}
            >
              <Filter className="w-3.5 h-3.5" />
              Filters +
            </button>

            <button
              onClick={() =>
                setTimeframeFilter((prev) =>
                  prev === 'THIS_WEEK' ? 'ALL' : 'THIS_WEEK'
                )
              }
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg border ${
                timeframeFilter === 'THIS_WEEK'
                  ? 'bg-[#1c3d4a] text-white border-[#1c3d4a]'
                  : 'bg-slate-50 text-slate-700 border-slate-200'
              }`}
            >
              This week +
            </button>
          </div>
        </div>

        {/* Active filters */}
        {(statusFilter !== 'ALL' ||
          originFilter !== 'ALL' ||
          destinationFilter !== 'ALL' ||
          priorityFilter !== 'ALL' ||
          timeframeFilter !== 'ALL' ||
          coldOnly ||
          searchQuery) && (
          <div className="flex flex-wrap items-center gap-2 pt-1 text-xs">
            <span className="text-[11px] font-bold text-slate-400">
              ACTIVE FILTERS:
            </span>

            {searchQuery && (
              <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-700">
                Query: {searchQuery}
                <button
                  onClick={() => setSearchQuery('')}
                  className="ml-2"
                >
                  ×
                </button>
              </span>
            )}

            {statusFilter !== 'ALL' && (
              <span className="px-2 py-0.5 rounded-full bg-[#1c3d4a] text-white">
                Status: {statusFilter}
                <button
                  onClick={() => setStatusFilter('ALL')}
                  className="ml-2"
                >
                  ×
                </button>
              </span>
            )}

            {coldOnly && (
              <span className="px-2 py-0.5 rounded-full bg-sky-100 text-sky-800">
                Cold-chain
                <button
                  onClick={() => setColdOnly(false)}
                  className="ml-2"
                >
                  ×
                </button>
              </span>
            )}

            <button
              onClick={resetAllFilters}
              className="text-amber-600 font-bold text-[11px]"
            >
              Clear All
            </button>
          </div>
        )}

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50/80 text-slate-500 uppercase font-bold text-[10px] tracking-wider border-y border-slate-100">
                <th className="py-3 px-4">BOOKING / ROUTE</th>
                <th className="py-3 px-4">STORE</th>
                <th className="py-3 px-4">REQUESTED BY</th>
                <th className="py-3 px-4">PICKUP</th>
                <th className="py-3 px-4">VEHICLE</th>
                <th className="py-3 px-4">STATUS</th>
                <th className="py-3 px-4 text-right">ACTION</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {!loading && filteredBookings.length === 0 ? (
                <tr>
                  <td colSpan="7" className="py-10 text-center text-slate-400">
                    No transportation bookings found.
                  </td>
                </tr>
              ) : (
                filteredBookings.map((b) => {
                  const isPending = b.status === 'PENDING';

                  return (
                    <tr
                      key={b.id}
                      className="hover:bg-slate-50/80 transition-colors group"
                    >
                      <td className="py-3.5 px-4">
                        <div className="font-mono font-bold text-slate-900 flex items-center gap-1.5">
                          {b.bookingRef}
                          {b.requiresColdStorage && (
                            <Snowflake className="w-3 h-3 text-sky-600" />
                          )}
                        </div>

                        <div className="text-[11px] text-slate-400 mt-0.5">
                          {b.originName} - {b.destinationName}
                        </div>
                      </td>

                      <td className="py-3.5 px-4 font-semibold text-slate-800">
                        {b.originName}
                      </td>

                      <td className="py-3.5 px-4 text-slate-800 font-medium">
                        {b.requestedBy}
                      </td>

                      <td className="py-3.5 px-4 text-slate-700">
                        {b.pickupTime || 'Not specified'}
                      </td>

                      <td className="py-3.5 px-4 font-mono font-semibold text-slate-900">
                        {b.assignedVehicle === 'Unassigned' ? (
                          <span className="text-rose-600 font-sans font-medium">
                            Unassigned
                          </span>
                        ) : (
                          b.assignedVehicle
                        )}
                      </td>

                      <td className="py-3.5 px-4">
                        {renderStatusPill(b)}
                      </td>

                      <td className="py-3.5 px-4 text-right">
                        <button
                          onClick={() => setSelectedBookingForApproval(b)}
                          className={`inline-flex items-center gap-1 px-3 py-1 text-xs font-bold rounded-lg transition-all ${
                            isPending
                              ? 'text-white bg-amber-500 hover:bg-amber-600'
                              : 'text-slate-700 bg-slate-100 hover:bg-slate-200'
                          }`}
                        >
                          {isPending ? 'Review & Approve' : 'View Details'}
                          <ArrowRight className="w-3 h-3" />
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>

          <div className="pt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-400">
            <div>
              Showing {filteredBookings.length} of {bookings.length} bookings
            </div>
          </div>
        </div>
      </div>

      {/* Approval Modal */}
      {selectedBookingForApproval && (
        <BookingApprovalModal
          booking={selectedBookingForApproval}
          onClose={() => setSelectedBookingForApproval(null)}
          onApprove={handleApproveBooking}
          onReject={handleRejectBooking}
          onRequestRevision={handleRequestRevision}
        />
      )}
    </div>
  );
}
