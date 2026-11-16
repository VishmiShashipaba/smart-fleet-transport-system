
import { Routes, Route, Navigate } from "react-router-dom";

import Home from "./pages/home/Home";
import Login from "./pages/login/Login";
import CapacityDashboard from "./pages/vehicleCapacity/CapacityDashboard";

import BookingStatus from "./pages/booking/BookingStatus";
import BookingHistory from "./pages/booking/BookingHistory";

import VehicleOperations from "./VehicleOperations";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />

      <Route path="/login" element={<Login />} />

      <Route
        path="/vehicleCapacity"
        element={<CapacityDashboard />}
      />

      <Route
        path="/bookings/status"
        element={<BookingStatus />}
      />

      <Route
        path="/bookings/history"
        element={<BookingHistory />}
      />

      <Route
        path="/vehicle-operations"
        element={<VehicleOperations />}
      />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
