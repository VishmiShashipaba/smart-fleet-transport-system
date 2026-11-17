import { useState, useMemo } from 'react';
import Navbar from '../components/Navbar';
import {
  HiOutlinePlus,
  HiOutlineCalendarDays,
  HiOutlineChevronLeft,
  HiOutlineChevronRight,
  HiOutlineTruck,
  HiOutlineClock,
  HiOutlineCheckCircle,
  HiOutlineXMark,
  HiOutlineBuildingStorefront,
  HiOutlineShieldCheck,
  HiOutlineInformationCircle,
} from 'react-icons/hi2';

export default function StoreSchedule() {
  const [selectedDate, setSelectedDate] = useState('Wednesday, 04 Nov 2026');
  const [selectedStore, setSelectedStore] = useState('Colombo Central (3 Bays Active)');
  const [showBookingModal, setShowBookingModal] = useState(false);
  const [targetBay, setTargetBay] = useState('Bay 2');
  const [bookingFormData, setBookingFormData] = useState({
    bay: 'Bay 2',
    timeSlot: '11:00 AM - 12:30 PM',
    vehiclePlate: 'WP CAB 4821',
    driverName: 'Nimal Perera',
    operationType: 'Outbound Loading',
    route: 'Colombo → Kandy Hub',
    notes: 'Forklift required for pallet loading',
  });
  const [bookingSuccess, setBookingSuccess] = useState(false);

  // Live bay schedule slots
  const [baySlots, setBaySlots] = useState({
    bay1: [
      {
        id: 'b1-1',
        time: '08:00 - 09:30',
        status: 'Completed',
        statusBadge: 'completed',
        vehicle: 'WP CAB 4821',
        details: 'Loading • Kandy Hub',
      },
      {
        id: 'b1-2',
        time: '10:00 - 11:30',
        status: 'Currently Loading',
        statusBadge: 'loading',
        vehicle: 'WP CAA 1942',
        details: 'Destination: Galle Store',
      },
      {
        id: 'b1-3',
        time: '01:00 PM - 02:30 PM',
        status: 'Inbound',
        statusBadge: 'inbound',
        vehicle: 'TR-1043',
        details: 'Arriving from Kandy',
      },
      {
        id: 'b1-4',
        time: '03:00 PM • Free Slot',
        status: 'Available to Book',
        statusBadge: 'available',
        isFreeSlot: true,
      },
    ],
    bay2: [
      {
        id: 'b2-1',
        time: '09:00 - 10:30',
        status: 'At Gate',
        statusBadge: 'at_gate',
        vehicle: 'BK-1047',
        details: 'Galle Delivery (Curtain-side)',
      },
      {
        id: 'b2-2',
        time: '11:00 AM onwards',
        status: 'Available to Book',
        statusBadge: 'available',
        details: 'Open window for afternoon deliveries',
        isFreeSlot: true,
      },
    ],
    bay3: [
      {
        id: 'b3-1',
        time: '08:30 - 09:30',
        status: 'Completed',
        statusBadge: 'completed',
        vehicle: 'Small Parts Dispatch',
        details: 'Toyota HiAce • Local Delivery',
      },
      {
        id: 'b3-2',
        time: '10:30 - 11:30',
        status: 'Reserved',
        statusBadge: 'reserved',
        vehicle: 'Express Courier Drop',
        details: 'WP DA 7182',
      },
      {
        id: 'b3-3',
        time: 'Afternoon Slots',
        status: 'Available to Book',
        statusBadge: 'available',
        details: 'Multiple open 1-hour slots',
        isFreeSlot: true,
      },
    ],
  });

  // Table: Upcoming Truck Arrivals Today (5 movements total matching approved design)
  const truckArrivals = useMemo(
    () => [
      {
        id: 'arr-1',
        time: '08:00 - 09:30',
        bay: 'Bay 1',
        vehicle: 'WP CAB 4821 (16T Isuzu)',
        driver: 'Nimal Perera',
        route: 'Colombo → Kandy Hub',
        movementType: 'Outbound Delivery',
        status: 'Completed',
        statusStyle: 'bg-gray-100 text-gray-700 border-gray-200',
      },
      {
        id: 'arr-2',
        time: '10:00 - 11:30',
        bay: 'Bay 1',
        vehicle: 'WP CAA 1942 (24T Prime Mover)',
        driver: 'Anura Jayasinghe',
        route: 'Colombo → Galle Store',
        movementType: 'Outbound Heavy Freight',
        status: 'Currently Loading',
        statusStyle: 'bg-amber-50 text-amber-800 border-amber-200/80',
      },
      {
        id: 'arr-3',
        time: '09:00 - 10:30',
        bay: 'Bay 2',
        vehicle: 'BK-1047 (10T Curtain-side)',
        driver: 'Manjula Fernando',
        route: 'Galle Hub → Colombo',
        movementType: 'Inbound Pallets',
        status: 'At Gate',
        statusStyle: 'bg-blue-50 text-blue-700 border-blue-200/80',
      },
      {
        id: 'arr-4',
        time: '10:30 - 11:30',
        bay: 'Bay 3',
        vehicle: 'WP DA 7182 (Toyota HiAce)',
        driver: 'Sunil Rathnayake',
        route: 'Colombo → Local Retail Drop',
        movementType: 'Express Courier',
        status: 'Reserved',
        statusStyle: 'bg-indigo-50 text-indigo-700 border-indigo-200/80',
      },
      {
        id: 'arr-5',
        time: '01:00 PM - 02:30 PM',
        bay: 'Bay 1',
        vehicle: 'TR-1043 (16T Rigid Truck)',
        driver: 'T. M. Peris',
        route: 'Kandy Regional Depot → Colombo',
        movementType: 'Inbound Shipment',
        status: 'Arriving Soon',
        statusStyle: 'bg-teal-50 text-teal-800 border-teal-200/80',
      },
    ],
    []
  );

  const getSlotBadge = (statusBadge, status) => {
    switch (statusBadge) {
      case 'completed':
        return (
          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-gray-100 text-gray-600 border border-gray-200">
            {status}
          </span>
        );
      case 'loading':
        return (
          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-50 text-amber-800 border border-amber-200">
            {status}
          </span>
        );
      case 'at_gate':
        return (
          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-blue-50 text-blue-700 border border-blue-200">
            {status}
          </span>
        );
      case 'inbound':
        return (
          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-teal-50 text-teal-800 border border-teal-200">
            {status}
          </span>
        );
      case 'reserved':
        return (
          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-indigo-50 text-indigo-700 border border-indigo-200">
            {status}
          </span>
        );
      default:
        return null;
    }
  };

  const handleOpenBookingModal = (bayName = 'Bay 2') => {
    setTargetBay(bayName);
    setBookingFormData((prev) => ({ ...prev, bay: bayName }));
    setShowBookingModal(true);
  };

  const handleBookingSubmit = (e) => {
    e.preventDefault();
    setBookingSuccess(true);
    setTimeout(() => {
      setBookingSuccess(false);
      setShowBookingModal(false);
    }, 1500);
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      {/* Navbar with header action */}
      <Navbar
        breadcrumb="OPERATIONS / STORE PORTAL WORKSPACE"
        title="Store Loading Schedule"
        subtitle="See when trucks are arriving and reserve loading bay slots."
        action={
          <button
            onClick={() => handleOpenBookingModal('Bay 2')}
            className="inline-flex items-center gap-2 bg-[#0F2B34] hover:bg-[#16383D] text-white text-xs font-semibold px-4 py-2.5 rounded-lg shadow-sm transition"
          >
            <HiOutlinePlus className="w-4 h-4" />
            + Book a Loading Slot
          </button>
        }
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-8 py-8 space-y-7">
        {/* ─── Date Picker & Bay Filter Header Bar ──────────────────────── */}
        <div className="bg-white rounded-xl border border-gray-200/90 p-4 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5 bg-gray-50 border border-gray-200 rounded-lg p-1">
              <button
                className="p-1.5 hover:bg-white rounded-md text-gray-500 hover:text-gray-900 transition"
                title="Previous Day"
              >
                <HiOutlineChevronLeft className="w-3.5 h-3.5" />
              </button>
              <div className="flex items-center gap-2 px-2 text-xs font-bold text-gray-800">
                <HiOutlineCalendarDays className="w-4 h-4 text-brand-900" />
                <span>Today, {selectedDate}</span>
              </div>
              <button
                className="p-1.5 hover:bg-white rounded-md text-gray-500 hover:text-gray-900 transition"
                title="Next Day"
              >
                <HiOutlineChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
            <span className="px-2.5 py-1 text-[11px] font-bold rounded-md bg-emerald-50 text-emerald-700 border border-emerald-200/70">
              Today
            </span>
          </div>

          <div className="flex items-center gap-2.5">
            <span className="text-xs text-gray-500 font-medium">Facility:</span>
            <select
              value={selectedStore}
              onChange={(e) => setSelectedStore(e.target.value)}
              className="bg-gray-50 border border-gray-200 rounded-lg px-3 py-1.5 text-xs font-bold text-gray-800 focus:outline-none focus:border-brand-900"
            >
              <option value="Colombo Central (3 Bays Active)">Colombo Central (3 Bays Active)</option>
              <option value="Kandy Branch Store (2 Bays Active)">Kandy Branch Store (2 Bays Active)</option>
              <option value="Galle Store (2 Bays Active)">Galle Store (2 Bays Active)</option>
            </select>
          </div>
        </div>

        {/* ─── Top Section: Bay Availability Overview ─────────────────── */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <h2 className="text-base font-extrabold text-gray-900 tracking-tight">
                Bay Availability Overview
              </h2>
              <span className="flex items-center gap-1.5 text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200/70">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                Updated in real-time
              </span>
            </div>
          </div>

          {/* 3 Column Cards for the 3 Bays */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {/* ─── BAY 1: Large Trucks & Heavy Ramp ─── */}
            <div className="bg-white rounded-xl border border-gray-200/90 shadow-sm overflow-hidden flex flex-col justify-between">
              <div>
                <div className="p-4 border-b border-gray-100 flex items-center justify-between bg-gray-50/50">
                  <div className="flex items-center gap-2.5">
                    <span className="w-7 h-7 rounded-lg bg-[#0F2B34] text-white font-bold flex items-center justify-center text-xs shadow-xs">
                      1
                    </span>
                    <div>
                      <h3 className="text-xs font-bold text-gray-900">Bay 1</h3>
                      <p className="text-[10px] text-gray-500">Large Trucks & Heavy Ramp</p>
                    </div>
                  </div>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                    Active
                  </span>
                </div>

                <div className="p-4 space-y-3">
                  {baySlots.bay1.map((slot) => (
                    <div key={slot.id}>
                      {slot.isFreeSlot ? (
                        <div className="p-3 rounded-lg border border-dashed border-emerald-300 bg-emerald-50/30 flex items-center justify-between">
                          <div>
                            <p className="text-xs font-bold text-gray-800">{slot.time}</p>
                            <p className="text-[11px] text-emerald-700 font-medium">Available to Book</p>
                          </div>
                          <button
                            onClick={() => handleOpenBookingModal('Bay 1')}
                            className="px-2.5 py-1 rounded bg-[#0F2B34] hover:bg-[#16383D] text-white text-[11px] font-bold shadow-2xs transition"
                          >
                            Book
                          </button>
                        </div>
                      ) : (
                        <div className="p-2.5 rounded-lg border border-gray-200/80 bg-gray-50/50">
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-bold text-gray-800">{slot.time}</span>
                            {getSlotBadge(slot.statusBadge, slot.status)}
                          </div>
                          <p className="text-xs font-semibold text-gray-900 mt-1">{slot.vehicle}</p>
                          <p className="text-[11px] text-gray-500">{slot.details}</p>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* ─── BAY 2: Medium Trucks & Pallet Dock ─── */}
            <div className="bg-white rounded-xl border border-gray-200/90 shadow-sm overflow-hidden flex flex-col justify-between">
              <div>
                <div className="p-4 border-b border-gray-100 flex items-center justify-between bg-gray-50/50">
                  <div className="flex items-center gap-2.5">
                    <span className="w-7 h-7 rounded-lg bg-[#0F2B34] text-white font-bold flex items-center justify-center text-xs shadow-xs">
                      2
                    </span>
                    <div>
                      <h3 className="text-xs font-bold text-gray-900">Bay 2</h3>
                      <p className="text-[10px] text-gray-500">Medium Trucks & Pallet Dock</p>
                    </div>
                  </div>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-800 border border-amber-200">
                    Truck Waiting
                  </span>
                </div>

                <div className="p-4 space-y-3">
                  {baySlots.bay2.map((slot) => (
                    <div key={slot.id}>
                      {slot.isFreeSlot ? (
                        <div className="p-3 rounded-lg border border-dashed border-emerald-300 bg-emerald-50/30 flex items-center justify-between">
                          <div>
                            <p className="text-xs font-bold text-gray-800">{slot.time}</p>
                            <p className="text-[11px] text-emerald-700 font-medium">Available to Book</p>
                            <p className="text-[10px] text-gray-500 mt-0.5">{slot.details}</p>
                          </div>
                          <button
                            onClick={() => handleOpenBookingModal('Bay 2')}
                            className="px-2.5 py-1 rounded bg-[#0F2B34] hover:bg-[#16383D] text-white text-[11px] font-bold shadow-2xs transition"
                          >
                            Book Slot
                          </button>
                        </div>
                      ) : (
                        <div className="p-2.5 rounded-lg border border-gray-200/80 bg-gray-50/50">
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-bold text-gray-800">{slot.time}</span>
                            {getSlotBadge(slot.statusBadge, slot.status)}
                          </div>
                          <p className="text-xs font-semibold text-gray-900 mt-1">{slot.vehicle}</p>
                          <p className="text-[11px] text-gray-500">{slot.details}</p>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              <div className="p-3 bg-gray-50/70 border-t border-gray-100 text-[11px] text-gray-500 flex items-center gap-1.5">
                <HiOutlineInformationCircle className="w-3.5 h-3.5 text-gray-400 shrink-0" />
                <span>Note: Bay 2 has forklift and pallet-jack clearance.</span>
              </div>
            </div>

            {/* ─── BAY 3: Express Vans & Parcels ─── */}
            <div className="bg-white rounded-xl border border-gray-200/90 shadow-sm overflow-hidden flex flex-col justify-between">
              <div>
                <div className="p-4 border-b border-gray-100 flex items-center justify-between bg-gray-50/50">
                  <div className="flex items-center gap-2.5">
                    <span className="w-7 h-7 rounded-lg bg-[#0F2B34] text-white font-bold flex items-center justify-center text-xs shadow-xs">
                      3
                    </span>
                    <div>
                      <h3 className="text-xs font-bold text-gray-900">Bay 3</h3>
                      <p className="text-[10px] text-gray-500">Express Vans & Parcels</p>
                    </div>
                  </div>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
                    Available
                  </span>
                </div>

                <div className="p-4 space-y-3">
                  {baySlots.bay3.map((slot) => (
                    <div key={slot.id}>
                      {slot.isFreeSlot ? (
                        <div className="p-3 rounded-lg border border-dashed border-emerald-300 bg-emerald-50/30 flex items-center justify-between">
                          <div>
                            <p className="text-xs font-bold text-gray-800">{slot.time}</p>
                            <p className="text-[11px] text-emerald-700 font-medium">Available to Book</p>
                            <p className="text-[10px] text-gray-500 mt-0.5">{slot.details}</p>
                          </div>
                          <button
                            onClick={() => handleOpenBookingModal('Bay 3')}
                            className="px-2.5 py-1 rounded bg-[#0F2B34] hover:bg-[#16383D] text-white text-[11px] font-bold shadow-2xs transition"
                          >
                            Book Slot
                          </button>
                        </div>
                      ) : (
                        <div className="p-2.5 rounded-lg border border-gray-200/80 bg-gray-50/50">
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-bold text-gray-800">{slot.time}</span>
                            {getSlotBadge(slot.statusBadge, slot.status)}
                          </div>
                          <p className="text-xs font-semibold text-gray-900 mt-1">{slot.vehicle}</p>
                          <p className="text-[11px] text-gray-500">{slot.details}</p>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ─── Bottom Section: Upcoming Truck Arrivals Today ─────────── */}
        <div className="bg-white rounded-xl border border-gray-200/90 shadow-sm overflow-hidden">
          <div className="p-6 border-b border-gray-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <div className="flex items-center gap-2.5">
                <h2 className="text-base font-extrabold text-gray-900 tracking-tight">
                  Upcoming Truck Arrivals Today
                </h2>
                <span className="px-2.5 py-0.5 text-xs font-bold rounded-full bg-gray-100 text-gray-700">
                  5 movements total
                </span>
              </div>
              <p className="text-xs text-gray-500 mt-0.5">
                Simple timeline of scheduled vehicles arriving at the loading docks.
              </p>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-gray-200/80 bg-gray-50/70 text-[11px] font-bold text-gray-400 uppercase tracking-wider">
                  <th className="py-3 px-6">Time</th>
                  <th className="py-3 px-6">Truck & Driver</th>
                  <th className="py-3 px-6">Coming From / Going To</th>
                  <th className="py-3 px-6 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 text-xs">
                {truckArrivals.map((arr) => (
                  <tr key={arr.id} className="hover:bg-gray-50/75 transition">
                    <td className="py-3.5 px-6">
                      <p className="font-bold text-gray-900">{arr.time}</p>
                      <span className="inline-block mt-0.5 text-[10px] font-bold text-gray-500 bg-gray-100 px-1.5 py-0.2 rounded">
                        {arr.bay}
                      </span>
                    </td>
                    <td className="py-3.5 px-6">
                      <p className="font-semibold text-gray-800">{arr.vehicle}</p>
                      <p className="text-[11px] text-gray-400">Driver: {arr.driver}</p>
                    </td>
                    <td className="py-3.5 px-6">
                      <p className="font-semibold text-gray-800">{arr.route}</p>
                      <p className="text-[11px] text-gray-400">{arr.movementType}</p>
                    </td>
                    <td className="py-3.5 px-6 text-right">
                      <span
                        className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold border ${arr.statusStyle}`}
                      >
                        {arr.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* ─── Modal: Book a Loading Slot ──────────────────────────────── */}
      {showBookingModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full border border-gray-200 overflow-hidden animate-fadeIn">
            <div className="p-5 border-b border-gray-100 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-teal-50 border border-teal-200 flex items-center justify-center text-teal-800">
                  <HiOutlineTruck className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-gray-900">Book a Loading Slot</h3>
                  <p className="text-[11px] text-gray-500">
                    Reserve dock clearance for truck loading or unloading
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowBookingModal(false)}
                className="text-gray-400 hover:text-gray-600 p-1"
              >
                <HiOutlineXMark className="w-5 h-5" />
              </button>
            </div>

            {bookingSuccess ? (
              <div className="p-8 text-center space-y-3">
                <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto text-2xl">
                  <HiOutlineCheckCircle className="w-8 h-8" />
                </div>
                <h4 className="text-base font-bold text-gray-900">Loading Bay Slot Confirmed!</h4>
                <p className="text-xs text-gray-500">
                  Slot reserved at {bookingFormData.bay} for {bookingFormData.vehiclePlate} (
                  {bookingFormData.timeSlot}).
                </p>
              </div>
            ) : (
              <form onSubmit={handleBookingSubmit} className="p-5 space-y-4 text-xs">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-bold text-gray-700 mb-1">Target Loading Bay</label>
                    <select
                      value={bookingFormData.bay}
                      onChange={(e) =>
                        setBookingFormData({ ...bookingFormData, bay: e.target.value })
                      }
                      className="w-full bg-gray-50 border border-gray-200 rounded-lg p-2.5 text-xs text-gray-800 font-semibold focus:outline-none focus:border-brand-900"
                    >
                      <option value="Bay 1">Bay 1 (Heavy Trucks & Pallet Ramp)</option>
                      <option value="Bay 2">Bay 2 (Medium Trucks & Dock)</option>
                      <option value="Bay 3">Bay 3 (Express Vans & Parcels)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block font-bold text-gray-700 mb-1">Time Slot Window</label>
                    <select
                      value={bookingFormData.timeSlot}
                      onChange={(e) =>
                        setBookingFormData({ ...bookingFormData, timeSlot: e.target.value })
                      }
                      className="w-full bg-gray-50 border border-gray-200 rounded-lg p-2.5 text-xs text-gray-800 font-semibold focus:outline-none focus:border-brand-900"
                    >
                      <option value="11:00 AM - 12:30 PM">11:00 AM - 12:30 PM</option>
                      <option value="01:00 PM - 02:30 PM">01:00 PM - 02:30 PM</option>
                      <option value="03:00 PM - 04:30 PM">03:00 PM - 04:30 PM</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-bold text-gray-700 mb-1">Vehicle Plate / No.</label>
                    <input
                      type="text"
                      value={bookingFormData.vehiclePlate}
                      onChange={(e) =>
                        setBookingFormData({ ...bookingFormData, vehiclePlate: e.target.value })
                      }
                      className="w-full bg-gray-50 border border-gray-200 rounded-lg p-2.5 text-xs text-gray-800 focus:outline-none focus:border-brand-900"
                      required
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-gray-700 mb-1">Assigned Driver</label>
                    <input
                      type="text"
                      value={bookingFormData.driverName}
                      onChange={(e) =>
                        setBookingFormData({ ...bookingFormData, driverName: e.target.value })
                      }
                      className="w-full bg-gray-50 border border-gray-200 rounded-lg p-2.5 text-xs text-gray-800 focus:outline-none focus:border-brand-900"
                      required
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-bold text-gray-700 mb-1">Operation Type</label>
                    <select
                      value={bookingFormData.operationType}
                      onChange={(e) =>
                        setBookingFormData({ ...bookingFormData, operationType: e.target.value })
                      }
                      className="w-full bg-gray-50 border border-gray-200 rounded-lg p-2.5 text-xs text-gray-800 focus:outline-none focus:border-brand-900"
                    >
                      <option value="Outbound Loading">Outbound Loading (Dispatch)</option>
                      <option value="Inbound Unloading">Inbound Unloading (Receipt)</option>
                      <option value="Cross-dock Transfer">Cross-dock Transfer</option>
                    </select>
                  </div>
                  <div>
                    <label className="block font-bold text-gray-700 mb-1">Route / Hub</label>
                    <input
                      type="text"
                      value={bookingFormData.route}
                      onChange={(e) =>
                        setBookingFormData({ ...bookingFormData, route: e.target.value })
                      }
                      className="w-full bg-gray-50 border border-gray-200 rounded-lg p-2.5 text-xs text-gray-800 focus:outline-none focus:border-brand-900"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-bold text-gray-700 mb-1">Special Requirements / Notes</label>
                  <input
                    type="text"
                    value={bookingFormData.notes}
                    onChange={(e) =>
                      setBookingFormData({ ...bookingFormData, notes: e.target.value })
                    }
                    className="w-full bg-gray-50 border border-gray-200 rounded-lg p-2.5 text-xs text-gray-800 focus:outline-none focus:border-brand-900"
                    placeholder="e.g. Forklift required, side-curtain opening"
                  />
                </div>

                <div className="pt-3 border-t border-gray-100 flex items-center justify-end gap-2.5">
                  <button
                    type="button"
                    onClick={() => setShowBookingModal(false)}
                    className="px-4 py-2 rounded-lg border border-gray-200 text-gray-700 font-semibold hover:bg-gray-50 transition"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-lg bg-[#0F2B34] hover:bg-[#16383D] text-white font-semibold shadow-xs transition"
                  >
                    Confirm Booking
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
