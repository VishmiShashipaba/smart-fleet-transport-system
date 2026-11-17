import { useState } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import Home from "./pages/home/Home";
import Login from "./pages/login/Login";
import LiveTracking from "./pages/live-tracking/LiveTracking";
import BookingManagement from "./pages/booking-management/BookingManagement";
import BookingDetails from "./pages/booking-management/BookingDetails";
import BookingActivity from "./pages/booking-management/BookingActivity";
import { sampleBookings } from "./pages/booking-management/bookingData";
import TeamBookingPage from "./pages/booking-management/TeamBookingPage";
import OdithaBookingApproval from "./pages/booking-management/oditha/BookingManagement";
import BookingStatus from "./pages/booking-management/hansani/BookingStatus";
import BookingHistory from "./pages/booking-management/hansani/BookingHistory";

export default function App() {
  // Booking list is kept here so the Booking Management, Booking Details and
  // Activity Log pages all see the same bookings (Oshani)
  const [bookings, setBookings] = useState(sampleBookings);

  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login />} />
      <Route path="/live-tracking" element={<LiveTracking />} />

      {/* Booking pages (Oshani) */}
      <Route path="/bookings" element={<BookingManagement bookings={bookings} setBookings={setBookings} />} />
      <Route path="/bookings/activity" element={<BookingActivity bookings={bookings} />} />

      {/* Booking pages from my teammates, joined into the same module (Sprint 3 integration) */}
      <Route path="/bookings/approvals" element={<TeamBookingPage><OdithaBookingApproval /></TeamBookingPage>} />
      <Route path="/bookings/status" element={<TeamBookingPage><BookingStatus /></TeamBookingPage>} />
      <Route path="/bookings/history" element={<TeamBookingPage><BookingHistory /></TeamBookingPage>} />

      {/* Booking details (Oshani) - kept after the pages above, e.g. /bookings/BK-1048 */}
      <Route path="/bookings/:id" element={<BookingDetails bookings={bookings} setBookings={setBookings} />} />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
