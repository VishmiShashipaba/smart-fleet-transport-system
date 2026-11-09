import { useParams, useNavigate } from 'react-router-dom';
import { useBookings } from '../context/BookingContext';
import Navbar from '../components/Navbar';
import BookingForm from '../components/BookingForm';

export default function EditBooking() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { bookings } = useBookings();

  const booking = bookings.find((b) => b.id === id || b.bookingNumber === id);

  if (!booking) {
    return (
      <div className="min-h-screen bg-[#F8FAFC]">
        <Navbar
          breadcrumb="OPERATIONS / BOOKINGS / EDIT"
          title="Booking Not Found"
        />
        <div className="max-w-xl mx-auto px-4 py-16 text-center">
          <div className="bg-white rounded-xl border border-gray-200 p-8 shadow-sm">
            <h3 className="text-base font-bold text-gray-900 mb-2">Booking Not Found</h3>
            <p className="text-xs text-gray-500 mb-6">
              The booking with ID {id} does not exist or has been removed.
            </p>
            <button
              onClick={() => navigate('/bookings/status')}
              className="bg-[#0F2B34] hover:bg-[#16383D] text-white text-xs font-semibold px-4 py-2 rounded-lg transition"
            >
              Back to Booking Status
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      <Navbar
        breadcrumb={`OPERATIONS / BOOKINGS / EDIT / ${booking.bookingNumber}`}
        title="Edit Transportation Booking"
        subtitle={`Modify route, schedule, or cargo items for reference ${booking.bookingNumber}.`}
      />
      <BookingForm booking={booking} isEdit />
    </div>
  );
}
