// TeamBookingPage.jsx
// Sprint 3 – Booking Module Integration (Oshani)
// Puts a teammate's booking page inside our team layout (sidebar + top bar)
// and adds the booking tabs on top, so every booking page looks like one module.

import AdminLayout from "../../components/layout/AdminLayout";
import BookingTabs from "./BookingTabs"; // BookingTabs also loads Booking.css

export default function TeamBookingPage({ children }) {
  return (
    <AdminLayout>
      <div className="bk-page">
        <BookingTabs />
        {/* The teammate's page is shown here */}
        {children}
      </div>
    </AdminLayout>
  );
}
