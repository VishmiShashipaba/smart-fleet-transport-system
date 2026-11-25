
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import WorkplaceDashboard from "./pages/dashboard/WorkplaceDashboard";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/workplace" replace />} />
        <Route path="/workplace" element={<WorkplaceDashboard />} />
        <Route path="*" element={<Navigate to="/workplace" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
