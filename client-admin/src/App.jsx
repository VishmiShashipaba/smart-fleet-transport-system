
import { Routes, Route, Navigate } from "react-router-dom";

import Home from "./pages/home/Home";
import Login from "./pages/login/Login";
import CapacityDashboard from "./pages/vehicleCapacity/CapacityDashboard";

import BookingStatus from "./pages/booking/BookingStatus";
import BookingHistory from "./pages/booking/BookingHistory";

export default function App() {
  return (
    <Routes>
      {/* Home */}
      <Route path="/" element={<Home />} />

      {/* Login */}
      <Route path="/login" element={<Login />} />

      {/* Vehicle Capacity Management */}
      <Route
        path="/vehicleCapacity"
        element={<CapacityDashboard />}
      />

      {/* Booking Management */}
      <Route
        path="/bookings/status"
        element={<BookingStatus />}
      />

      <Route
        path="/bookings/history"
        element={<BookingHistory />}
      />

      {/* Default Route */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
