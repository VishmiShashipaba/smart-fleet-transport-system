import Navbar from '../components/Navbar';
import BookingForm from '../components/BookingForm';

export default function CreateBooking() {
  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      <Navbar
        breadcrumb="OPERATIONS / BOOKINGS / NEW BOOKING"
        title="Create a Transportation Booking"
        subtitle="Request a vehicle to transport items to another company store."
      />
      <BookingForm />
    </div>
  );
}
