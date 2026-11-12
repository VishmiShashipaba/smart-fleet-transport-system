import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useBookings, STORES, TIME_SLOTS } from '../context/BookingContext';
import { useAuth } from '../context/AuthContext';
import {
  HiOutlineCheck,
  HiOutlinePlus,
  HiOutlineTrash,
  HiOutlineCheckCircle,
  HiOutlineClock,
  HiOutlineCalendarDays,
} from 'react-icons/hi2';

export default function BookingForm({ booking = null, isEdit = false }) {
  const navigate = useNavigate();
  const { createBooking, updateBooking } = useBookings();
  const { user } = useAuth();

  // Form State
  const [origin, setOrigin] = useState(user?.store || 'Colombo Central Store');
  const [destination, setDestination] = useState('Kandy Branch Store');
  const [date, setDate] = useState('2026-11-05');
  const [timeOfDay, setTimeOfDay] = useState('Morning (8 AM - 12 PM)');
  const [selectedSlot, setSelectedSlot] = useState('08:30 AM - 10:00 AM');
  const [notes, setNotes] = useState('');
  const [items, setItems] = useState([
    { name: 'Boxes of Fabric', quantity: 50, unit: 'Boxes' },
    { name: 'Packaging Cartons', quantity: 70, unit: 'Boxes' },
  ]);

  const [errors, setErrors] = useState({});
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [submittedBookingId, setSubmittedBookingId] = useState('');

  // If in Edit mode, pre-populate from booking
  useEffect(() => {
    if (isEdit && booking) {
      setOrigin(booking.origin || 'Colombo Central Store');
      setDestination(booking.destination || 'Kandy Branch Store');
      // Format date if needed
      setDate(booking.date ? (booking.date.includes('/') ? booking.date.split('/').reverse().join('-') : booking.date) : '2026-11-05');
      setTimeOfDay(booking.timeOfDay || 'Morning (8 AM - 12 PM)');
      setSelectedSlot(booking.slot || '08:30 AM - 10:00 AM');
      setNotes(booking.notes || '');
      if (booking.items && booking.items.length > 0) {
        setItems(booking.items);
      }
    }
  }, [isEdit, booking]);

  // Calculations for summary
  const totalItemCount = items.reduce((acc, curr) => acc + (Number(curr.quantity) || 0), 0);
  const itemTypeCount = items.filter((i) => i.name.trim() !== '').length;

  const handleAddItem = () => {
    setItems((prev) => [...prev, { name: '', quantity: 10, unit: 'Boxes' }]);
  };

  const handleRemoveItem = (index) => {
    if (items.length <= 1) return;
    setItems((prev) => prev.filter((_, i) => i !== index));
  };

  const handleItemChange = (index, field, value) => {
    setItems((prev) => {
      const updated = [...prev];
      updated[index] = { ...updated[index], [field]: value };
      return updated;
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    // Validation
    const newErrors = {};
    if (!destination) newErrors.destination = 'Destination store is required';
    if (!date) newErrors.date = 'Date is required';
    if (items.some((i) => !i.name.trim() || Number(i.quantity) <= 0)) {
      newErrors.items = 'Please ensure all items have valid names and positive quantities';
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setErrors({});

    const payload = {
      origin,
      destination,
      date,
      timeOfDay,
      slot: selectedSlot,
      notes,
      requestedBy: user?.name || 'Yasith Wijesinghe',
      items: items.map((i) => ({
        name: i.name,
        quantity: Number(i.quantity),
        unit: i.unit || 'Boxes',
      })),
    };

    if (isEdit && booking) {
      updateBooking(booking.id, payload);
      setSubmittedBookingId(booking.id);
      setShowSuccessModal(true);
    } else {
      const newBk = createBooking(payload);
      setSubmittedBookingId(newBk.id);
      setShowSuccessModal(true);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-8 py-8">
      {/* Success Modal */}
      {showSuccessModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl max-w-md w-full p-6 text-center space-y-4">
            <div className="w-14 h-14 rounded-full bg-emerald-50 text-emerald-600 mx-auto flex items-center justify-center">
              <HiOutlineCheckCircle className="w-8 h-8" />
            </div>
            <h3 className="text-xl font-bold text-gray-900">
              {isEdit ? 'Booking Updated Successfully' : 'Booking Created Successfully'}
            </h3>
            <p className="text-xs text-gray-500">
              {isEdit
                ? `Booking ${submittedBookingId} has been updated in the dispatch schedule.`
                : `Booking reference ${submittedBookingId} has been generated and queued for approval.`}
            </p>
            <div className="p-3 bg-gray-50 rounded-lg text-xs text-gray-700 font-mono">
              Reference ID: <strong className="text-brand-900">{submittedBookingId}</strong>
            </div>
            <button
              onClick={() => navigate('/bookings/status')}
              className="w-full bg-[#0F2B34] hover:bg-[#16383D] text-white py-2.5 rounded-lg text-xs font-semibold transition"
            >
              View Booking Status & Tracking &rarr;
            </button>
          </div>
        </div>
      )}

      {errors.items && (
        <div className="mb-6 p-4 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700">
          {errors.items}
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column (Forms Sections 1, 2, 3) */}
          <div className="lg:col-span-8 space-y-6">
            {/* ─── SECTION 1: Where is it going? ───────────────────────── */}
            <div className="bg-white rounded-xl border border-gray-200/90 shadow-sm p-6 sm:p-7">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-8 h-8 rounded-full bg-[#0F2B34] text-white flex items-center justify-center text-sm font-bold shadow-sm">
                  1
                </div>
                <div>
                  <h2 className="text-base font-bold text-gray-900">Where is it going?</h2>
                  <p className="text-xs text-gray-500">
                    Select origin, destination, and the desired transfer time.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                {/* Pickup Store */}
                <div>
                  <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-1.5">
                    Pickup Store
                  </label>
                  <div className="flex items-center justify-between bg-gray-50/80 border border-gray-200 rounded-lg px-3.5 py-2.5">
                    <span className="text-xs font-semibold text-gray-900">{origin}</span>
                    <span className="text-[10px] font-bold bg-teal-50 text-teal-700 border border-teal-200/70 px-2 py-0.5 rounded-full">
                      Current Store
                    </span>
                  </div>
                </div>

                {/* Destination Store */}
                <div>
                  <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-1.5">
                    Destination Store <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={destination}
                    onChange={(e) => setDestination(e.target.value)}
                    className="w-full bg-white border border-gray-200 rounded-lg px-3.5 py-2.5 text-xs font-medium text-gray-900 focus:outline-none focus:border-brand-900 focus:ring-1 focus:ring-brand-900 transition"
                  >
                    <option value="Kandy Branch Store">Kandy Branch Store</option>
                    <option value="Galle Store">Galle Store</option>
                    <option value="Colombo Central Store">Colombo Central Store</option>
                  </select>
                </div>

                {/* When Needed Date */}
                <div>
                  <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-1.5">
                    When Needed (Date) <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <input
                      type="date"
                      value={date}
                      onChange={(e) => setDate(e.target.value)}
                      className="w-full bg-white border border-gray-200 rounded-lg px-3.5 py-2 text-xs font-medium text-gray-900 focus:outline-none focus:border-brand-900 focus:ring-1 focus:ring-brand-900 transition"
                    />
                  </div>
                </div>

                {/* Time of Day */}
                <div>
                  <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-1.5">
                    Time of Day <span className="text-red-500">*</span>
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setTimeOfDay('Morning (8 AM - 12 PM)')}
                      className={`py-2 px-2 rounded-lg text-[11px] font-medium border text-center transition ${
                        timeOfDay.includes('Morning')
                          ? 'bg-[#0F2B34] text-white border-[#0F2B34] shadow-sm font-semibold'
                          : 'bg-white text-gray-700 border-gray-200 hover:bg-gray-50'
                      }`}
                    >
                      Morning (8 AM - 12 PM)
                    </button>
                    <button
                      type="button"
                      onClick={() => setTimeOfDay('Afternoon (12 PM - 4 PM)')}
                      className={`py-2 px-2 rounded-lg text-[11px] font-medium border text-center transition ${
                        timeOfDay.includes('Afternoon')
                          ? 'bg-[#0F2B34] text-white border-[#0F2B34] shadow-sm font-semibold'
                          : 'bg-white text-gray-700 border-gray-200 hover:bg-gray-50'
                      }`}
                    >
                      Afternoon (12 PM - 4 PM)
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* ─── SECTION 2: What are you sending? ─────────────────────── */}
            <div className="bg-white rounded-xl border border-gray-200/90 shadow-sm p-6 sm:p-7">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-8 h-8 rounded-full bg-[#0F2B34] text-white flex items-center justify-center text-sm font-bold shadow-sm">
                  2
                </div>
                <div>
                  <h2 className="text-base font-bold text-gray-900">What are you sending?</h2>
                  <p className="text-xs text-gray-500">Enter item names and quantities.</p>
                </div>
              </div>

              {/* Items List Table */}
              <div className="space-y-3">
                <div className="grid grid-cols-12 gap-3 text-[11px] font-bold text-gray-400 uppercase tracking-wider px-1">
                  <div className="col-span-6">Item Name</div>
                  <div className="col-span-3 text-center">Quantity</div>
                  <div className="col-span-2">Unit</div>
                  <div className="col-span-1"></div>
                </div>

                {items.map((item, index) => (
                  <div key={index} className="grid grid-cols-12 gap-3 items-center">
                    <div className="col-span-6">
                      <input
                        type="text"
                        value={item.name}
                        onChange={(e) => handleItemChange(index, 'name', e.target.value)}
                        placeholder="e.g. Boxes of Fabric"
                        className="w-full bg-white border border-gray-200 rounded-lg px-3 py-2 text-xs text-gray-900 font-medium focus:outline-none focus:border-brand-900 focus:ring-1 focus:ring-brand-900 transition"
                      />
                    </div>

                    <div className="col-span-3">
                      <input
                        type="number"
                        min="1"
                        value={item.quantity}
                        onChange={(e) => handleItemChange(index, 'quantity', e.target.value)}
                        className="w-full text-center bg-white border border-gray-200 rounded-lg px-3 py-2 text-xs font-bold text-gray-900 focus:outline-none focus:border-brand-900 focus:ring-1 focus:ring-brand-900 transition"
                      />
                    </div>

                    <div className="col-span-2">
                      <select
                        value={item.unit}
                        onChange={(e) => handleItemChange(index, 'unit', e.target.value)}
                        className="w-full bg-white border border-gray-200 rounded-lg px-2 py-2 text-xs text-gray-700 focus:outline-none focus:border-brand-900 transition"
                      >
                        <option value="Boxes">Boxes</option>
                        <option value="Pcs">Pcs</option>
                        <option value="Bales">Bales</option>
                        <option value="Kg">Kg</option>
                        <option value="Units">Units</option>
                      </select>
                    </div>

                    <div className="col-span-1 text-right">
                      {items.length > 1 && (
                        <button
                          type="button"
                          onClick={() => handleRemoveItem(index)}
                          className="p-1.5 text-gray-400 hover:text-red-500 rounded-md transition"
                        >
                          <HiOutlineTrash className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              {/* Add item & Summary row */}
              <div className="mt-5 pt-4 border-t border-gray-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={handleAddItem}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-900 hover:text-brand-700 bg-brand-50/80 hover:bg-brand-100/70 border border-brand-200/60 px-3.5 py-2 rounded-lg transition self-start"
                >
                  <HiOutlinePlus className="w-4 h-4" />
                  Add Another Item
                </button>

                <div className="text-right text-xs text-gray-500">
                  <span className="text-gray-400">Summary of items to send: </span>
                  <strong className="text-gray-800 font-bold">
                    Total Items: {itemTypeCount} types ({totalItemCount} items)
                  </strong>
                </div>
              </div>
            </div>

            {/* ─── SECTION 3: Pick a Loading Bay Time ───────────────────── */}
            <div className="bg-white rounded-xl border border-gray-200/90 shadow-sm p-6 sm:p-7">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-8 h-8 rounded-full bg-[#0F2B34] text-white flex items-center justify-center text-sm font-bold shadow-sm">
                  3
                </div>
                <div>
                  <h2 className="text-base font-bold text-gray-900">Pick a Loading Bay Time</h2>
                  <p className="text-xs text-gray-500">
                    Choose an available loading time slot at Colombo Central.
                  </p>
                </div>
              </div>

              {/* Available Time Slots Grid */}
              <div className="mb-6">
                <label className="block text-[11px] font-bold text-gray-400 uppercase tracking-wider mb-2.5">
                  Available Time Slots
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {TIME_SLOTS.slice(0, 2).map((slot) => {
                    const isSelected = selectedSlot === slot.time;
                    return (
                      <button
                        key={slot.id}
                        type="button"
                        onClick={() => setSelectedSlot(slot.time)}
                        className={`p-3.5 rounded-xl border text-left flex items-center justify-between transition ${
                          isSelected
                            ? 'border-brand-900 bg-teal-50/40 ring-1 ring-brand-900 shadow-sm'
                            : 'border-gray-200 bg-white hover:border-gray-300'
                        }`}
                      >
                        <div>
                          <p className="text-xs font-bold text-gray-900">{slot.time}</p>
                          <p className="text-[11px] text-gray-500 mt-0.5">{slot.bay}</p>
                        </div>
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1 ${
                            isSelected
                              ? 'bg-brand-900 text-white'
                              : 'bg-emerald-50 text-emerald-700 border border-emerald-200/70'
                          }`}
                        >
                          {isSelected && <HiOutlineCheck className="w-3 h-3" />}
                          {isSelected ? 'Selected' : 'Available'}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Special Instructions */}
              <div>
                <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-1.5">
                  Any Special Instructions (Optional)
                </label>
                <textarea
                  rows={3}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="e.g. Handle with care, forklift needed at destination, etc."
                  className="w-full bg-white border border-gray-200 rounded-lg p-3 text-xs text-gray-900 placeholder-gray-400 focus:outline-none focus:border-brand-900 focus:ring-1 focus:ring-brand-900 transition"
                />
              </div>
            </div>
          </div>

          {/* Right Column: Booking Summary Card */}
          <div className="lg:col-span-4 sticky top-6 space-y-4">
            <div className="bg-white rounded-xl border border-gray-200/90 shadow-sm p-6 space-y-5">
              <div className="border-b border-gray-100 pb-3">
                <span className="text-[10px] font-bold uppercase tracking-widest text-gray-400">
                  Booking Summary
                </span>
                <h3 className="text-base font-extrabold text-gray-900 mt-0.5">Dispatch Request</h3>
              </div>

              <div className="space-y-3.5 text-xs">
                <div className="flex justify-between py-1 border-b border-gray-50">
                  <span className="text-gray-400">Pickup</span>
                  <span className="font-semibold text-gray-900 text-right">
                    {origin.replace(' Store', '')}
                  </span>
                </div>

                <div className="flex justify-between py-1 border-b border-gray-50">
                  <span className="text-gray-400">Destination</span>
                  <span className="font-semibold text-gray-900 text-right">
                    {destination}
                  </span>
                </div>

                <div className="flex justify-between py-1 border-b border-gray-50">
                  <span className="text-gray-400">Date & Time</span>
                  <span className="font-semibold text-gray-900 text-right">
                    {timeOfDay.split(' ')[0]} ({timeOfDay.split('(')[1]?.replace(')', '')})<br />
                    <span className="text-gray-500 font-normal">{date}</span>
                  </span>
                </div>

                <div className="flex justify-between py-1 border-b border-gray-50">
                  <span className="text-gray-400">Loading Slot</span>
                  <span className="font-semibold text-gray-900 text-right">{selectedSlot}</span>
                </div>

                <div className="flex justify-between py-1">
                  <span className="text-gray-400">Estimated Items</span>
                  <span className="font-bold text-gray-900 text-right">
                    {itemTypeCount} types ({totalItemCount} items)
                  </span>
                </div>
              </div>

              {/* Ready notice */}
              <div className="p-3 bg-emerald-50/70 border border-emerald-200/80 rounded-lg flex items-center gap-2.5 text-xs text-emerald-800">
                <HiOutlineCheckCircle className="w-5 h-5 text-emerald-600 flex-shrink-0" />
                <span className="font-medium text-[11px]">Loading slot is ready to reserve.</span>
              </div>

              {/* Form Action Buttons */}
              <div className="pt-2 space-y-2.5">
                <button
                  type="submit"
                  className="w-full bg-[#0F2B34] hover:bg-[#16383D] text-white py-3 rounded-lg text-xs font-bold tracking-wide shadow-sm transition"
                >
                  {isEdit ? 'Update Booking' : 'Submit Booking'}
                </button>

                <button
                  type="button"
                  onClick={() => navigate('/bookings/status')}
                  className="w-full bg-white hover:bg-gray-50 text-gray-700 border border-gray-200 py-2.5 rounded-lg text-xs font-semibold transition"
                >
                  Save Draft
                </button>

                <div className="text-center pt-1">
                  <Link
                    to="/bookings/status"
                    className="text-xs text-gray-400 hover:text-gray-600 font-medium transition"
                  >
                    Cancel and go back
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}
