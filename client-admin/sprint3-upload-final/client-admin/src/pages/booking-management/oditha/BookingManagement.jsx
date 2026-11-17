import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Search, Filter, Plus, CheckCircle2, Clock, ArrowRight, Snowflake, X
} from 'lucide-react';
import { INITIAL_BOOKINGS } from './mockBookingsData';
import BookingFilters from './BookingFilters';
import BookingApprovalModal from './BookingApprovalModal';

export default function BookingManagement() {
  const navigate = useNavigate();
  const [bookings, setBookings] = useState(INITIAL_BOOKINGS);

  // Search input state (matching screenshot: "Search ID, route, requester")
  const [searchQuery, setSearchQuery] = useState('');

  // Filter states
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [originFilter, setOriginFilter] = useState('ALL');
  const [destinationFilter, setDestinationFilter] = useState('ALL');
  const [priorityFilter, setPriorityFilter] = useState('ALL');
  const [timeframeFilter, setTimeframeFilter] = useState('ALL');
  const [coldOnly, setColdOnly] = useState(false);
  const [isFilterPanelOpen, setIsFilterPanelOpen] = useState(false);

  // Selected booking for approval modal
  const [selectedBookingForApproval, setSelectedBookingForApproval] = useState(null);

  // Toast / notification state
  const [toastMessage, setToastMessage] = useState(null);

  // Summary statistics (Matching Screenshot: 18, 04, 11, 03)
  const stats = useMemo(() => {
    const total = bookings.length;
    const awaitingApproval = bookings.filter(b => b.status === 'PENDING').length;
    const confirmed = bookings.filter(b => b.status === 'CONFIRMED').length;
    const unassigned = bookings.filter(b => b.status === 'NEEDS_VEHICLE' || b.assignedVehicle === 'Unassigned').length;

    return { total, awaitingApproval, confirmed, unassigned };
  }, [bookings]);

  // Filtered & Searched bookings
  const filteredBookings = useMemo(() => {
    return bookings.filter(b => {
      // Search matching: ID, route (origin/destination), requester, vehicle plate
      const q = searchQuery.toLowerCase().trim();
      if (q) {
        const matchId = b.bookingRef.toLowerCase().includes(q) || b.id.toLowerCase().includes(q);
        const matchRoute = b.originName.toLowerCase().includes(q) || b.destinationName.toLowerCase().includes(q);
        const matchRequester = b.requestedBy.toLowerCase().includes(q);
        const matchVehicle = b.assignedVehicle.toLowerCase().includes(q);
        const matchItems = b.items.some(item => item.name.toLowerCase().includes(q));

        if (!matchId && !matchRoute && !matchRequester && !matchVehicle && !matchItems) {
          return false;
        }
      }

      // Status Filter
      if (statusFilter !== 'ALL') {
        if (statusFilter === 'NEEDS_VEHICLE') {
          if (b.status !== 'NEEDS_VEHICLE' && b.assignedVehicle !== 'Unassigned') return false;
        } else if (b.status !== statusFilter) {
          return false;
        }
      }

      // Origin Store Filter
      if (originFilter !== 'ALL' && b.originStore !== originFilter) return false;

      // Destination Store Filter
      if (destinationFilter !== 'ALL' && b.destinationStore !== destinationFilter) return false;

      // Priority Filter
      if (priorityFilter !== 'ALL') {
        if (priorityFilter === 'URGENT_COLD') {
          if (!b.requiresColdStorage && b.priority !== 'URGENT_COLD') return false;
        } else if (b.priority !== priorityFilter) {
          return false;
        }
      }

      // Timeframe Filter
      if (timeframeFilter === 'TODAY' && !b.pickupTime.includes('Today')) return false;
      if (timeframeFilter === 'TOMORROW' && !b.pickupTime.includes('Tomorrow')) return false;

      // Cold Chain Only
      if (coldOnly && !b.requiresColdStorage) return false;

      return true;
    });
  }, [bookings, searchQuery, statusFilter, originFilter, destinationFilter, priorityFilter, timeframeFilter, coldOnly]);

  // Handle Approve action
  const handleApproveBooking = (bookingId, approvalData) => {
    setBookings(prev => prev.map(b => {
      if (b.id === bookingId) {
        return {
          ...b,
          status: 'CONFIRMED',
          assignedVehicle: approvalData.assignedVehicle || b.assignedVehicle,
          vehicleModel: approvalData.vehicleModel || b.vehicleModel,
          approvalDetails: {
            approvedBy: 'Oditha (Coordinator)',
            approvedAt: new Date().toLocaleString([], { hour: '2-digit', minute: '2-digit', month: 'short', day: 'numeric' }),
            notes: approvalData.notes
          }
        };
      }
      return b;
    }));

    showToast(`Booking ${bookingId} successfully approved and vehicle allocated!`);
  };

  // Handle Reject action
  const handleRejectBooking = (bookingId, reason) => {
    setBookings(prev => prev.map(b => {
      if (b.id === bookingId) {
        return {
          ...b,
          status: 'REJECTED',
          approvalDetails: {
            approvedBy: 'Oditha (Coordinator)',
            approvedAt: new Date().toLocaleString([], { hour: '2-digit', minute: '2-digit', month: 'short', day: 'numeric' }),
            rejectionReason: reason
          }
        };
      }
      return b;
    }));

    showToast(`Booking ${bookingId} has been rejected.`);
  };

  // Handle Request Revision
  const handleRequestRevision = (bookingId, revisionNotes) => {
    setBookings(prev => prev.map(b => {
      if (b.id === bookingId) {
        return {
          ...b,
          status: 'PENDING',
          purpose: `${b.purpose} [Revision Requested by Oditha: ${revisionNotes}]`
        };
      }
      return b;
    }));

    showToast(`Revision request sent for booking ${bookingId}.`);
  };

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4000);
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

  // Render Status Pill matching exact screenshot design
  const renderStatusPill = (booking) => {
    const isUnassigned = booking.assignedVehicle === 'Unassigned' || booking.status === 'NEEDS_VEHICLE';

    if (booking.status === 'CONFIRMED') {
      return (
        <span className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full text-xs font-semibold bg-[#e8f5e9] text-[#2e7d32] border border-[#c8e6c9]/60">
          <span className="w-1.5 h-1.5 rounded-full bg-[#2e7d32]"></span>
          Confirmed
        </span>
      );
    }

    if (booking.status === 'PENDING') {
      return (
        <span className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full text-xs font-semibold bg-[#fff3e0] text-[#e65100] border border-[#ffe0b2]/60">
          <span className="w-1.5 h-1.5 rounded-full bg-[#e65100]"></span>
          Pending
        </span>
      );
    }

    if (booking.status === 'IN_TRANSIT') {
      return (
        <span className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full text-xs font-semibold bg-[#e3f2fd] text-[#1565c0] border border-[#bbdefb]/60">
          <span className="w-1.5 h-1.5 rounded-full bg-[#1565c0]"></span>
          In transit
        </span>
      );
    }

    if (isUnassigned) {
      return (
        <span className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full text-xs font-semibold bg-[#ffebee] text-[#c62828] border border-[#ffcdd2]/60">
          <span className="w-1.5 h-1.5 rounded-full bg-[#c62828]"></span>
          Needs vehicle
        </span>
      );
    }

    if (booking.status === 'REJECTED') {
      return (
        <span className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full text-xs font-semibold bg-slate-200 text-slate-700">
          <span className="w-1.5 h-1.5 rounded-full bg-slate-500"></span>
          Rejected
        </span>
      );
    }

    return null;
  };

  return (
    <div className="space-y-6">
      
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-20 right-8 z-50 p-4 rounded-xl bg-[#0f2b35] text-white shadow-xl flex items-center gap-3 animate-in fade-in slide-in-from-top-4 duration-200 text-xs font-semibold">
          <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
          <span>{toastMessage}</span>
          <button onClick={() => setToastMessage(null)} className="ml-2 text-slate-400 hover:text-white">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Page Title & Main Action (Matching screenshot layout) */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="text-[10px] font-bold text-slate-400 tracking-wider uppercase font-mono">
            OPERATIONS / BOOKINGS / APPROVALS
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight mt-0.5">
            Booking Approvals
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Filter booking requests and review them for approval.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={() => {
              const firstPending = bookings.find(b => b.status === 'PENDING');
              if (firstPending) setSelectedBookingForApproval(firstPending);
            }}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-bold rounded-xl text-[#0d2026] bg-amber-400 hover:bg-amber-500 shadow-xs transition-all"
          >
            <Clock className="w-4 h-4" />
            <span>Review Pending ({stats.awaitingApproval})</span>
          </button>

          <button
            onClick={() => navigate('/bookings', { state: { openNewBooking: true } })} // opens the "New booking" form (Sprint 3 integration)
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-bold rounded-xl text-white bg-[#0f2b35] hover:bg-[#091c23] shadow-xs transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>New booking</span>
          </button>
        </div>
      </div>

      {/* KPI Cards Row (Exact 4 Cards from Screenshot) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* TOTAL BOOKINGS */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200/70 shadow-xs">
          <div className="text-[11px] font-bold text-slate-400 tracking-wider uppercase mb-1">
            TOTAL BOOKINGS
          </div>
          <div className="flex items-baseline justify-between mt-2">
            <div className="text-3xl font-extrabold text-slate-900 font-mono">
              {stats.total < 10 ? `0${stats.total}` : stats.total}
            </div>
            <span className="text-[11px] font-semibold text-emerald-600 flex items-center">
              ↑ 12% today
            </span>
          </div>
        </div>

        {/* AWAITING APPROVAL */}
        <div 
          onClick={() => setStatusFilter(prev => prev === 'PENDING' ? 'ALL' : 'PENDING')}
          className={`p-5 rounded-2xl border transition-all cursor-pointer shadow-xs ${
            statusFilter === 'PENDING' ? 'bg-[#fff3e0]/40 border-amber-300 ring-1 ring-amber-300' : 'bg-white border-slate-200/70 hover:border-amber-300'
          }`}
        >
          <div className="text-[11px] font-bold text-slate-400 tracking-wider uppercase mb-1">
            AWAITING APPROVAL
          </div>
          <div className="flex items-baseline justify-between mt-2">
            <div className="text-3xl font-extrabold text-amber-600 font-mono">
              {stats.awaitingApproval < 10 ? `0${stats.awaitingApproval}` : stats.awaitingApproval}
            </div>
            <span className="text-[11px] font-semibold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-full border border-amber-200">
              Needs review
            </span>
          </div>
        </div>

        {/* CONFIRMED */}
        <div 
          onClick={() => setStatusFilter(prev => prev === 'CONFIRMED' ? 'ALL' : 'CONFIRMED')}
          className={`p-5 rounded-2xl border transition-all cursor-pointer shadow-xs ${
            statusFilter === 'CONFIRMED' ? 'bg-[#e8f5e9]/40 border-emerald-300 ring-1 ring-emerald-300' : 'bg-white border-slate-200/70 hover:border-emerald-300'
          }`}
        >
          <div className="text-[11px] font-bold text-slate-400 tracking-wider uppercase mb-1">
            CONFIRMED
          </div>
          <div className="flex items-baseline justify-between mt-2">
            <div className="text-3xl font-extrabold text-slate-900 font-mono">
              {stats.confirmed < 10 ? `0${stats.confirmed}` : stats.confirmed}
            </div>
            <span className="text-[11px] font-semibold text-emerald-600">
              Ready to dispatch
            </span>
          </div>
        </div>

        {/* UNASSIGNED */}
        <div 
          onClick={() => setStatusFilter(prev => prev === 'NEEDS_VEHICLE' ? 'ALL' : 'NEEDS_VEHICLE')}
          className={`p-5 rounded-2xl border transition-all cursor-pointer shadow-xs ${
            statusFilter === 'NEEDS_VEHICLE' ? 'bg-[#ffebee]/40 border-rose-300 ring-1 ring-rose-300' : 'bg-white border-slate-200/70 hover:border-rose-300'
          }`}
        >
          <div className="text-[11px] font-bold text-slate-400 tracking-wider uppercase mb-1">
            UNASSIGNED
          </div>
          <div className="flex items-baseline justify-between mt-2">
            <div className="text-3xl font-extrabold text-rose-600 font-mono">
              {stats.unassigned < 10 ? `0${stats.unassigned}` : stats.unassigned}
            </div>
            <span className="text-[11px] font-semibold text-rose-600">
              Vehicles needed
            </span>
          </div>
        </div>
      </div>

      {/* Advanced Filter Panel when toggled */}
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

      {/* Main Bookings Container Card (Matching Screenshot) */}
      <div className="bg-white rounded-2xl border border-slate-200/70 shadow-xs p-6 space-y-4">
        
        {/* Table Header with Search Bar and Filter Buttons */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-extrabold text-slate-900 tracking-tight">
              All bookings
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              {filteredBookings.length} requests across Colombo Central, Kandy and Galle
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {/* Search Input (Matching Screenshot placeholder: "Search ID, route, requester") */}
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search ID, route, requester"
                className="pl-8 pr-4 py-1.5 text-xs rounded-lg border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-1 focus:ring-teal-700 w-56 placeholder:text-slate-400"
              />
              {searchQuery && (
                <button 
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 text-xs"
                >
                  <X className="w-3 h-3" />
                </button>
              )}
            </div>

            {/* Filter Toggle Button (Matching Screenshot: "Filters +") */}
            <button
              onClick={() => setIsFilterPanelOpen(!isFilterPanelOpen)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors flex items-center gap-1.5 ${
                isFilterPanelOpen || statusFilter !== 'ALL' || originFilter !== 'ALL' || destinationFilter !== 'ALL' || coldOnly
                  ? 'bg-[#1c3d4a] text-white border-[#1c3d4a]'
                  : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
              }`}
            >
              <Filter className="w-3.5 h-3.5" />
              <span>Filters +</span>
            </button>

            {/* Quick Timeframe Button (Matching Screenshot: "This week +") */}
            <button
              onClick={() => setTimeframeFilter(prev => prev === 'THIS_WEEK' ? 'ALL' : 'THIS_WEEK')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors ${
                timeframeFilter === 'THIS_WEEK'
                  ? 'bg-[#1c3d4a] text-white border-[#1c3d4a]'
                  : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
              }`}
            >
              <span>This week +</span>
            </button>
          </div>
        </div>

        {/* Active Filters Bar if any active */}
        {(statusFilter !== 'ALL' || originFilter !== 'ALL' || destinationFilter !== 'ALL' || priorityFilter !== 'ALL' || timeframeFilter !== 'ALL' || coldOnly || searchQuery) && (
          <div className="flex flex-wrap items-center gap-2 pt-1 text-xs">
            <span className="text-[11px] font-bold text-slate-400">ACTIVE FILTERS:</span>
            {searchQuery && (
              <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 font-medium flex items-center gap-1">
                Query: "{searchQuery}"
                <X className="w-3 h-3 cursor-pointer" onClick={() => setSearchQuery('')} />
              </span>
            )}
            {statusFilter !== 'ALL' && (
              <span className="px-2 py-0.5 rounded-full bg-[#1c3d4a] text-white font-medium flex items-center gap-1">
                Status: {statusFilter}
                <X className="w-3 h-3 cursor-pointer" onClick={() => setStatusFilter('ALL')} />
              </span>
            )}
            {originFilter !== 'ALL' && (
              <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 font-medium flex items-center gap-1">
                Origin: {originFilter}
                <X className="w-3 h-3 cursor-pointer" onClick={() => setOriginFilter('ALL')} />
              </span>
            )}
            {coldOnly && (
              <span className="px-2 py-0.5 rounded-full bg-sky-100 text-sky-800 font-medium flex items-center gap-1">
                ❄️ Cold-chain
                <X className="w-3 h-3 cursor-pointer" onClick={() => setColdOnly(false)} />
              </span>
            )}
            <button onClick={resetAllFilters} className="text-amber-600 hover:underline font-bold text-[11px] ml-1">
              Clear All
            </button>
          </div>
        )}

        {/* Main Bookings Table (Exact columns matching screenshot) */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50/80 text-slate-500 uppercase font-bold text-[10px] tracking-wider border-y border-slate-100">
                <th className="py-3 px-4 rounded-l-lg">BOOKING / ROUTE</th>
                <th className="py-3 px-4">STORE</th>
                <th className="py-3 px-4">REQUESTED BY</th>
                <th className="py-3 px-4">PICKUP</th>
                <th className="py-3 px-4">VEHICLE</th>
                <th className="py-3 px-4">STATUS</th>
                <th className="py-3 px-4 text-right rounded-r-lg">ACTION</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredBookings.length === 0 ? (
                <tr>
                  <td colSpan="7" className="py-10 text-center text-slate-400">
                    No transportation bookings match the selected criteria. Try adjusting your search query or reset filters.
                  </td>
                </tr>
              ) : (
                filteredBookings.map(b => {
                  const isPending = b.status === 'PENDING';

                  return (
                    <tr key={b.id} className="hover:bg-slate-50/80 transition-colors group">
                      
                      {/* 1. BOOKING / ROUTE */}
                      <td className="py-3.5 px-4">
                        <div className="font-mono font-bold text-slate-900 group-hover:text-[#1c3d4a] transition-colors flex items-center gap-1.5">
                          <span>{b.bookingRef}</span>
                          {b.requiresColdStorage && <Snowflake className="w-3 h-3 text-sky-600" />}
                        </div>
                        <div className="text-[11px] text-slate-400 mt-0.5">
                          {b.originName.split(' ')[0]} - {b.destinationName.split(' ')[0]}
                        </div>
                      </td>

                      {/* 2. STORE */}
                      <td className="py-3.5 px-4 font-semibold text-slate-800">
                        {b.originName}
                      </td>

                      {/* 3. REQUESTED BY */}
                      <td className="py-3.5 px-4 text-slate-800 font-medium">
                        {b.requestedBy}
                      </td>

                      {/* 4. PICKUP */}
                      <td className="py-3.5 px-4 text-slate-700">
                        {b.pickupTime}
                      </td>

                      {/* 5. VEHICLE */}
                      <td className="py-3.5 px-4 font-mono font-semibold text-slate-900">
                        {b.assignedVehicle === 'Unassigned' ? (
                          <span className="text-rose-600 font-sans font-medium text-[11px]">Unassigned</span>
                        ) : (
                          b.assignedVehicle
                        )}
                      </td>

                      {/* 6. STATUS */}
                      <td className="py-3.5 px-4">
                        {renderStatusPill(b)}
                      </td>

                      {/* 7. ACTIONS (Sprint 2 Oditha Approval Flow) */}
                      <td className="py-3.5 px-4 text-right">
                        {isPending ? (
                          <button
                            onClick={() => setSelectedBookingForApproval(b)}
                            className="inline-flex items-center gap-1 px-3 py-1 text-xs font-bold rounded-lg text-white bg-amber-500 hover:bg-amber-600 shadow-xs transition-all"
                          >
                            <span>Review & Approve</span>
                            <ArrowRight className="w-3 h-3" />
                          </button>
                        ) : (
                          <button
                            onClick={() => setSelectedBookingForApproval(b)}
                            className="px-2.5 py-1 text-xs font-semibold rounded-lg text-slate-700 bg-slate-100 hover:bg-slate-200 transition-colors"
                          >
                            View Details
                          </button>
                        )}
                      </td>

                    </tr>
                  );
                })
              )}
            </tbody>
          </table>

          {/* Pagination Footer (Matching Screenshot: "Showing 1-4 of 18 bookings" "1 →") */}
          <div className="pt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-400">
            <div>
              Showing 1-{filteredBookings.length} of {bookings.length} bookings
            </div>
            <div className="flex items-center gap-1 font-bold text-slate-700">
              <span className="px-2 py-1 rounded bg-slate-100 text-slate-900">1</span>
              <span>→</span>
            </div>
          </div>
        </div>

      </div>

      {/* Booking Approval Modal Dialog */}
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

