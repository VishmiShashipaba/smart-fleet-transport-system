
import { Routes, Route, Navigate } from "react-router-dom";

import Home from "./pages/home/Home";
import Login from "./pages/login/Login";
import AdminDashboard from "./pages/AdminDashboard";
import CapacityDashboard from "./pages/vehicleCapacity/CapacityDashboard";

import BookingStatus from "./pages/booking/BookingStatus";
import BookingHistory from "./pages/booking/BookingHistory";

import VehicleOperations from "./VehicleOperations";

import TripPlanning from "./pages/tripPlanning/TripPlanning";
import VehicleAllocation from "./pages/vehicleAllocation/VehicleAllocation";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />

      <Route path="/login" element={<Login />} />

      <Route path="/admin" element={<AdminDashboard />} />

      <Route path="/vehicleCapacity" element={<CapacityDashboard />} />

      <Route path="/bookings/status" element={<BookingStatus />} />

      <Route path="/bookings/history" element={<BookingHistory />} />

      <Route path="/vehicle-operations" element={<VehicleOperations />} />

      <Route path="/trip-planning" element={<TripPlanning />} />

      <Route path="/vehicle-allocation" element={<VehicleAllocation />} />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
