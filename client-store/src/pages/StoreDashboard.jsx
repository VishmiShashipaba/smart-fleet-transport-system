import { useState, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import { useBookings } from '../context/BookingContext';
import { useAuth } from '../context/AuthContext';
import {
  HiOutlinePlus,
  HiOutlineMagnifyingGlass,
  HiOutlineArrowUp,
  HiOutlineClock,
  HiOutlineTruck,
  HiOutlineClipboardDocumentCheck,
  HiOutlineCalendarDays,
  HiOutlineCheckCircle,
  HiOutlinePhone,
  HiOutlineXMark,
  HiOutlineArrowRight,
  HiOutlineBuildingStorefront,
} from 'react-icons/hi2';

export default function StoreDashboard() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { bookings } = useBookings();

  // Search & Filters for Deliveries & Dispatches table
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState('All'); // 'All' | 'Dispatches' | 'Deliveries'
  const [currentPage, setCurrentPage] = useState(1);
  const [showSlotModal, setShowSlotModal] = useState(false);
  const [slotFormData, setSlotFormData] = useState({
    bay: 'Bay 3',
    time: '11:00 AM - 12:30 PM',
    tripType: 'Outbound Dispatch',
    vehicle: 'WP CAB 4821',
    driver: 'Nimal Perera',
    destination: 'Kandy Branch Store',
  });
  const [slotBookingSuccess, setSlotBookingSuccess] = useState(false);

  // Initial deliveries & dispatches matching approved design
  const initialTrips = useMemo(
    () => [
      {
        id: 'BK-1048',
        tripNo: 'BK-1048',
        type: 'Dispatches',
        origin: 'Colombo',
        destination: 'Kandy',
        routeText: 'Colombo → Kandy',
        scheduledTime: '08:30 AM',
        bay: 'Bay 1',
        vehicle: 'WP CAB 4821',
        driver: 'N. Perera',
        status: 'Loading',
        statusType: 'loading',
      },
      {
        id: 'BK-1047',
        tripNo: 'BK-1047',
        type: 'Deliveries',
        origin: 'Galle',
        destination: 'Colombo',
        routeText: 'Galle → Colombo',
        scheduledTime: '09:15 AM',
        bay: 'Bay 2',
        vehicle: 'BK-1047',
        driver: 'M. Fernando',
        status: 'At Gate',
        statusType: 'at_gate',
      },
      {
        id: 'BK-1046',
        tripNo: 'BK-1046',
        type: 'Deliveries',
        origin: 'Kandy',
        destination: 'Colombo',
        routeText: 'Kandy → Colombo',
        scheduledTime: '10:00 AM',
        bay: 'Bay 1',
        vehicle: 'NP CAA 1942',
        driver: 'A. Jayasinghe',
        status: 'Confirmed',
        statusType: 'confirmed',
      },
      {
        id: 'BK-1045',
        tripNo: 'BK-1045',
        type: 'Dispatches',
        origin: 'Colombo',
        destination: 'Galle',
        routeText: 'Colombo → Galle',
        scheduledTime: '11:30 AM',
        bay: 'Bay 3',
        vehicle: 'WP DA 7182',
        driver: 'S. Rathnayake',
        status: 'Scheduled',
        statusType: 'scheduled',
      },
      {
        id: 'TR-1044',
        tripNo: 'TR-1044',
        type: 'Deliveries',
        origin: 'Galle',
        destination: 'Colombo',
        routeText: 'Galle → Colombo',
        scheduledTime: '01:00 PM',
        bay: 'Bay 2',
        vehicle: 'WP CBF 5602',
        driver: 'K. De Silva',
        status: 'Scheduled',
        statusType: 'scheduled',
      },
      {
        id: 'TR-1043',
        tripNo: 'TR-1043',
        type: 'Deliveries',
        origin: 'Kandy',
        destination: 'Colombo',
        routeText: 'Kandy → Colombo',
        scheduledTime: '02:30 PM',
        bay: 'Bay 1',
        vehicle: 'WP CAB 1820',
        driver: 'T. M. Peris',
        status: 'Inbound',
        statusType: 'inbound',
      },
      {
        id: 'BK-1042',
        tripNo: 'BK-1042',
        type: 'Dispatches',
        origin: 'Colombo',
        destination: 'Kandy',
        routeText: 'Colombo → Kandy',
        scheduledTime: '03:45 PM',
        bay: 'Bay 3',
        vehicle: 'WP CAA 9021',
        driver: 'P. Alwis',
        status: 'Scheduled',
        statusType: 'scheduled',
      },
    ],
    []
  );

  // Filtered trips
  const filteredTrips = useMemo(() => {
    return initialTrips.filter((trip) => {
      const matchTab = activeTab === 'All' || trip.type === activeTab;
      const matchSearch =
        searchQuery.trim() === '' ||
        trip.tripNo.toLowerCase().includes(searchQuery.toLowerCase()) ||
        trip.routeText.toLowerCase().includes(searchQuery.toLowerCase()) ||
        trip.vehicle.toLowerCase().includes(searchQuery.toLowerCase()) ||
        trip.driver.toLowerCase().includes(searchQuery.toLowerCase());
      return matchTab && matchSearch;
    });
  }, [initialTrips, activeTab, searchQuery]);

  const pageSize = 4;
  const totalPages = Math.ceil(filteredTrips.length / pageSize) || 1;
  const paginatedTrips = filteredTrips.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  const getStatusBadge = (status) => {
    switch (status) {
      case 'Loading':
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-50 text-amber-800 border border-amber-200/80">
            Loading
          </span>
        );
      case 'At Gate':
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-50 text-blue-700 border border-blue-200/80">
            At Gate
          </span>
        );
      case 'Confirmed':
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200/80">
            Confirmed
          </span>
        );
      case 'Inbound':
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-teal-50 text-teal-800 border border-teal-200/80">
            Inbound
          </span>
        );
      case 'Scheduled':
      default:
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-slate-100 text-slate-700 border border-slate-200/80">
            Scheduled
          </span>
        );
    }
  };

  const handleBookSlotSubmit = (e) => {
    e.preventDefault();
    setSlotBookingSuccess(true);
    setTimeout(() => {
      setSlotBookingSuccess(false);
      setShowSlotModal(false);
    }, 1500);
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      {/* Navbar with header actions */}
      <Navbar
        breadcrumb="OPERATIONS / STORE PORTAL"
        title="Store Dashboard"
        subtitle="Overview of today's deliveries and dispatches at Colombo Central"
        action={
          <div className="flex items-center gap-2.5">
            <span className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white border border-gray-200 text-xs font-semibold text-gray-700 shadow-xs">
              <HiOutlineCalendarDays className="w-4 h-4 text-gray-500" />
              Today
            </span>
            <Link
              to="/bookings/create"
              className="inline-flex items-center gap-2 bg-[#0F2B34] hover:bg-[#16383D] text-white text-xs font-semibold px-4 py-2.5 rounded-lg shadow-sm transition"
            >
              <HiOutlinePlus className="w-4 h-4" />
              Create New Booking
            </Link>
          </div>
        }
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-8 py-8 space-y-7">
        {/* ─── 4 Top KPI Cards ────────────────────────────────────────── */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {/* 1. DISPATCHES TODAY */}
          <div className="bg-white rounded-xl border border-gray-200/90 p-5 shadow-sm">
            <p className="text-[11px] font-bold uppercase tracking-wider text-gray-400">
              Dispatches Today
            </p>
            <div className="mt-2 flex items-baseline justify-between">
              <span className="text-3xl font-black text-gray-900 tracking-tight">08 trips</span>
              <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200/60 px-2 py-0.5 rounded-full">
                <HiOutlineArrowUp className="w-3 h-3 text-emerald-600 stroke-[3]" />
                2 scheduled morning
              </span>
            </div>
          </div>

          {/* 2. DELIVERIES COMING IN */}
          <div className="bg-white rounded-xl border border-gray-200/90 p-5 shadow-sm">
            <p className="text-[11px] font-bold uppercase tracking-wider text-gray-400">
              Deliveries Coming In
            </p>
            <div className="mt-2 flex items-baseline justify-between">
              <span className="text-3xl font-black text-gray-900 tracking-tight">05 trips</span>
              <span className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-700 bg-amber-50 border border-amber-200/60 px-2 py-0.5 rounded-full">
                <HiOutlineClock className="w-3 h-3 text-amber-600 stroke-[2.5]" />
                2 arriving in 1 hour
              </span>
            </div>
          </div>

          {/* 3. LOADING BAYS AVAILABLE */}
          <div className="bg-white rounded-xl border border-gray-200/90 p-5 shadow-sm">
            <p className="text-[11px] font-bold uppercase tracking-wider text-gray-400">
              Loading Bays Available
            </p>
            <div className="mt-2 flex items-baseline justify-between">
              <span className="text-3xl font-black text-gray-900 tracking-tight">1 of 3 free</span>
              <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-teal-700 bg-teal-50 border border-teal-200/60 px-2.5 py-0.5 rounded-full">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                Bay 3 open right now
              </span>
            </div>
          </div>

          {/* 4. ITEMS TO CHECK */}
          <div className="bg-white rounded-xl border border-gray-200/90 p-5 shadow-sm">
            <p className="text-[11px] font-bold uppercase tracking-wider text-gray-400">
              Items to Check
            </p>
            <div className="mt-2 flex items-baseline justify-between">
              <span className="text-3xl font-black text-gray-900 tracking-tight">03 pending</span>
              <span className="inline-flex items-center gap-1 text-[11px] font-bold text-rose-700 bg-rose-50 border border-rose-200/60 px-2 py-0.5 rounded-full">
                Needs physical count
              </span>
            </div>
          </div>
        </div>

        {/* ─── Main Two-Column Layout ──────────────────────────────────── */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Column: Today's Deliveries & Dispatches (8 cols) */}
          <div className="lg:col-span-8 bg-white rounded-xl border border-gray-200/90 shadow-sm overflow-hidden">
            {/* Header + Tabs + Search */}
            <div className="p-6 border-b border-gray-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-base font-extrabold text-gray-900 tracking-tight">
                  Today's Deliveries & Dispatches
                </h2>
                <p className="text-xs text-gray-500 mt-0.5">
                  Simple overview of active trips and incoming transport
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {/* Tabs */}
                <div className="inline-flex rounded-lg bg-gray-100 p-1 text-xs font-semibold text-gray-600">
                  {['All', 'Dispatches', 'Deliveries'].map((tab) => (
                    <button
                      key={tab}
                      onClick={() => {
                        setActiveTab(tab);
                        setCurrentPage(1);
                      }}
                      className={`px-3 py-1 rounded-md transition ${
                        activeTab === tab
                          ? 'bg-white text-gray-900 shadow-xs font-bold'
                          : 'hover:text-gray-900'
                      }`}
                    >
                      {tab}
                    </button>
                  ))}
                </div>

                {/* Search */}
                <div className="relative">
                  <HiOutlineMagnifyingGlass className="w-3.5 h-3.5 text-gray-400 absolute left-2.5 top-2.5" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => {
                      setSearchQuery(e.target.value);
                      setCurrentPage(1);
                    }}
                    placeholder="Search trips..."
                    className="pl-8 pr-3 py-1.5 text-xs bg-gray-50 border border-gray-200 rounded-lg text-gray-800 placeholder-gray-400 focus:outline-none focus:border-brand-900 focus:bg-white transition w-36 sm:w-44"
                  />
                </div>

                {/* Shift Indicator */}
                <span className="hidden sm:inline-block px-2.5 py-1 text-[11px] font-bold rounded-md bg-gray-100 border border-gray-200 text-gray-700">
                  Shift A
                </span>
              </div>
            </div>

            {/* Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-gray-200/80 bg-gray-50/70 text-[11px] font-bold text-gray-400 uppercase tracking-wider">
                    <th className="py-3 px-6">TRIP & DESTINATION</th>
                    <th className="py-3 px-6">SCHEDULED TIME</th>
                    <th className="py-3 px-6">VEHICLE / DRIVER</th>
                    <th className="py-3 px-6">STATUS</th>
                    <th className="py-3 px-6 text-right">ACTION</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 text-xs">
                  {paginatedTrips.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="py-12 text-center text-gray-400 text-xs">
                        No trips found matching the selected filter.
                      </td>
                    </tr>
                  ) : (
                    paginatedTrips.map((trip) => (
                      <tr key={trip.id} className="hover:bg-gray-50/75 transition">
                        <td className="py-3.5 px-6">
                          <p className="font-bold text-gray-900">{trip.tripNo}</p>
                          <p className="text-[11px] text-gray-500 font-medium">{trip.routeText}</p>
                        </td>
                        <td className="py-3.5 px-6">
                          <p className="font-semibold text-gray-800">{trip.scheduledTime}</p>
                          <p className="text-[11px] text-gray-400">{trip.bay}</p>
                        </td>
                        <td className="py-3.5 px-6">
                          <p className="font-semibold text-gray-800">{trip.vehicle}</p>
                          <p className="text-[11px] text-gray-400">{trip.driver}</p>
                        </td>
                        <td className="py-3.5 px-6">{getStatusBadge(trip.status)}</td>
                        <td className="py-3.5 px-6 text-right">
                          <button
                            onClick={() => navigate(`/handover?trip=${trip.tripNo}`)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-teal-50 hover:bg-teal-100/80 text-teal-800 font-semibold text-xs border border-teal-200/70 transition shadow-2xs"
                          >
                            <HiOutlineClipboardDocumentCheck className="w-3.5 h-3.5 text-teal-700" />
                            Check Goods
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            {/* Pagination footer */}
            <div className="p-4 border-t border-gray-100 flex items-center justify-between text-xs text-gray-500">
              <span className="font-medium">
                Showing {paginatedTrips.length} of {filteredTrips.length} bookings today
              </span>
              <div className="flex items-center gap-1">
                {Array.from({ length: totalPages }, (_, i) => i + 1).map((pg) => (
                  <button
                    key={pg}
                    onClick={() => setCurrentPage(pg)}
                    className={`w-7 h-7 rounded-md font-bold text-xs flex items-center justify-center transition ${
                      currentPage === pg
                        ? 'bg-[#0F2B34] text-white shadow-xs'
                        : 'bg-white border border-gray-200 text-gray-700 hover:bg-gray-50'
                    }`}
                  >
                    {pg}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Right Column: Quick Bay Status (4 cols) */}
          <div className="lg:col-span-4 space-y-6">
            <div className="bg-white rounded-xl border border-gray-200/90 shadow-sm p-6">
              <div className="flex items-start justify-between">
                <div>
                  <h2 className="text-base font-extrabold text-gray-900 tracking-tight">
                    Quick Bay Status
                  </h2>
                  <p className="text-xs text-gray-500 mt-0.5">Colombo Central Loading Ramp</p>
                </div>
                <span className="px-2.5 py-0.5 text-[11px] font-bold rounded-md bg-gray-100 border border-gray-200 text-gray-700">
                  Shift A
                </span>
              </div>

              {/* Bay 1, 2, 3 cards */}
              <div className="mt-5 space-y-3.5">
                {/* Bay 01 */}
                <div className="p-3.5 rounded-xl border border-gray-200 bg-gray-50/60 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className="w-8 h-8 rounded-lg bg-gray-200/80 font-black text-gray-700 flex items-center justify-center text-xs">
                      01
                    </span>
                    <div>
                      <p className="text-xs font-bold text-gray-900">Loading Bay 01</p>
                      <p className="text-[11px] text-gray-500">Loading WP CAB 4821</p>
                    </div>
                  </div>
                  <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-50 text-amber-800 border border-amber-200/80">
                    Busy
                  </span>
                </div>

                {/* Bay 02 */}
                <div className="p-3.5 rounded-xl border border-gray-200 bg-gray-50/60 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className="w-8 h-8 rounded-lg bg-gray-200/80 font-black text-gray-700 flex items-center justify-center text-xs">
                      02
                    </span>
                    <div>
                      <p className="text-xs font-bold text-gray-900">Loading Bay 02</p>
                      <p className="text-[11px] text-gray-500">Reserved for Galle Inbound</p>
                    </div>
                  </div>
                  <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-blue-50 text-blue-700 border border-blue-200/80">
                    Reserved
                  </span>
                </div>

                {/* Bay 03 */}
                <div className="p-3.5 rounded-xl border border-emerald-200/80 bg-emerald-50/30 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className="w-8 h-8 rounded-lg bg-emerald-100 font-black text-emerald-800 flex items-center justify-center text-xs">
                      03
                    </span>
                    <div>
                      <p className="text-xs font-bold text-gray-900">Loading Bay 03</p>
                      <p className="text-[11px] text-emerald-700 font-medium">Bay 3 open right now</p>
                    </div>
                  </div>
                  <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
                    Free
                  </span>
                </div>
              </div>

              {/* Book a Time Slot CTA */}
              <div className="mt-5">
                <button
                  onClick={() => setShowSlotModal(true)}
                  className="w-full inline-flex items-center justify-center gap-2 bg-[#0F2B34] hover:bg-[#16383D] text-white text-xs font-semibold py-2.5 px-4 rounded-lg shadow-sm transition"
                >
                  <HiOutlineCalendarDays className="w-4 h-4" />
                  Book a Time Slot
                </button>
              </div>

              {/* Help line */}
              <div className="mt-4 p-3 rounded-lg bg-slate-50 border border-slate-200/80 flex items-center gap-2.5 text-xs text-gray-600">
                <HiOutlinePhone className="w-4 h-4 text-brand-900 shrink-0" />
                <span>
                  Need help? Contact Dispatch Desk at <strong className="text-gray-900">Ext. 204</strong>
                </span>
              </div>
            </div>

            {/* Quick Link Card to Store Schedule */}
            <div className="p-5 rounded-xl bg-gradient-to-br from-[#0F2B34] to-[#184452] text-white shadow-sm flex items-center justify-between">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-teal-300">
                  Full Yard Schedule
                </p>
                <p className="text-sm font-bold mt-0.5">Explore 3-Bay Timeline</p>
                <p className="text-[11px] text-gray-300 mt-1">
                  View full schedule of arriving & departing prime movers.
                </p>
              </div>
              <Link
                to="/schedule"
                className="w-9 h-9 rounded-lg bg-white/10 hover:bg-white/20 border border-white/20 flex items-center justify-center text-white transition shrink-0 ml-3"
              >
                <HiOutlineArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* ─── Modal: Book a Time Slot ─────────────────────────────────── */}
      {showSlotModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full border border-gray-200 overflow-hidden animate-fadeIn">
            <div className="p-5 border-b border-gray-100 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-teal-50 border border-teal-200 flex items-center justify-center text-teal-800">
                  <HiOutlineCalendarDays className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-gray-900">Book Loading Bay Time Slot</h3>
                  <p className="text-[11px] text-gray-500">Colombo Central Loading Ramp</p>
                </div>
              </div>
              <button
                onClick={() => setShowSlotModal(false)}
                className="text-gray-400 hover:text-gray-600 p-1"
              >
                <HiOutlineXMark className="w-5 h-5" />
              </button>
            </div>

            {slotBookingSuccess ? (
              <div className="p-8 text-center space-y-3">
                <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto text-2xl">
                  <HiOutlineCheckCircle className="w-8 h-8" />
                </div>
                <h4 className="text-base font-bold text-gray-900">Loading Slot Reserved!</h4>
                <p className="text-xs text-gray-500">
                  Bay slot has been allocated for {slotFormData.vehicle} at {slotFormData.time}.
                </p>
              </div>
            ) : (
              <form onSubmit={handleBookSlotSubmit} className="p-5 space-y-4 text-xs">
                <div>
                  <label className="block font-bold text-gray-700 mb-1">Select Loading Bay</label>
                  <select
                    value={slotFormData.bay}
                    onChange={(e) => setSlotFormData({ ...slotFormData, bay: e.target.value })}
                    className="w-full bg-gray-50 border border-gray-200 rounded-lg p-2.5 text-xs text-gray-800 font-semibold focus:outline-none focus:border-brand-900"
                  >
                    <option value="Bay 3">Bay 3 (Express Vans & Light Cargo - Open)</option>
                    <option value="Bay 2">Bay 2 (Medium Trucks & Pallet Ramp)</option>
                    <option value="Bay 1">Bay 1 (Heavy Prime Movers)</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-gray-700 mb-1">Select Time Window</label>
                  <select
                    value={slotFormData.time}
                    onChange={(e) => setSlotFormData({ ...slotFormData, time: e.target.value })}
                    className="w-full bg-gray-50 border border-gray-200 rounded-lg p-2.5 text-xs text-gray-800 font-semibold focus:outline-none focus:border-brand-900"
                  >
                    <option value="11:00 AM - 12:30 PM">11:00 AM - 12:30 PM (Immediate Window)</option>
                    <option value="01:00 PM - 02:30 PM">01:00 PM - 02:30 PM (Afternoon Shift)</option>
                    <option value="03:00 PM - 04:30 PM">03:00 PM - 04:30 PM (Evening Shift)</option>
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-bold text-gray-700 mb-1">Vehicle Plate</label>
                    <input
                      type="text"
                      value={slotFormData.vehicle}
                      onChange={(e) => setSlotFormData({ ...slotFormData, vehicle: e.target.value })}
                      className="w-full bg-gray-50 border border-gray-200 rounded-lg p-2.5 text-xs text-gray-800 focus:outline-none focus:border-brand-900"
                      required
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-gray-700 mb-1">Driver Name</label>
                    <input
                      type="text"
                      value={slotFormData.driver}
                      onChange={(e) => setSlotFormData({ ...slotFormData, driver: e.target.value })}
                      className="w-full bg-gray-50 border border-gray-200 rounded-lg p-2.5 text-xs text-gray-800 focus:outline-none focus:border-brand-900"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-bold text-gray-700 mb-1">Destination / Hub</label>
                  <select
                    value={slotFormData.destination}
                    onChange={(e) => setSlotFormData({ ...slotFormData, destination: e.target.value })}
                    className="w-full bg-gray-50 border border-gray-200 rounded-lg p-2.5 text-xs text-gray-800 focus:outline-none focus:border-brand-900"
                  >
                    <option value="Kandy Branch Store">Kandy Branch Store</option>
                    <option value="Galle Store">Galle Store</option>
                    <option value="Colombo Local Retail">Colombo Local Retail</option>
                  </select>
                </div>

                <div className="pt-3 border-t border-gray-100 flex items-center justify-end gap-2.5">
                  <button
                    type="button"
                    onClick={() => setShowSlotModal(false)}
                    className="px-4 py-2 rounded-lg border border-gray-200 text-gray-700 font-semibold hover:bg-gray-50 transition"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-lg bg-[#0F2B34] hover:bg-[#16383D] text-white font-semibold shadow-xs transition"
                  >
                    Confirm Reservation
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
