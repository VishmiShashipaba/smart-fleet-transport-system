import { Routes, Route, Navigate } from "react-router-dom";
import Home from "./pages/home/Home";
import Login from "./pages/login/Login";
import LiveTracking from "./pages/live-tracking/LiveTracking";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login />} />
      <Route path="/live-tracking" element={<LiveTracking />} />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
