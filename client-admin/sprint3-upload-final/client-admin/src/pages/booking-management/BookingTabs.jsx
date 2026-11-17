// BookingTabs.jsx
// Sprint 3 – Booking Module Integration (Oshani)
// A small tab bar that joins the booking pages made by our team into one module:
//   Dashboard & List  -> Oshani  (Sprint 1)
//   Filters & Approval -> Oditha (Sprint 2)
//   Status            -> Hansani (Sprint 2)
//   History           -> Hansani (Sprint 2)

import { NavLink } from "react-router-dom";
import "./Booking.css";

// One entry for each booking page
const tabs = [
  { label: "Dashboard & List", to: "/bookings", owner: "Oshani" },
  { label: "Filters & Approval", to: "/bookings/approvals", owner: "Oditha" },
  { label: "Status", to: "/bookings/status", owner: "Hansani" },
  { label: "History", to: "/bookings/history", owner: "Hansani" },
];

export default function BookingTabs() {
  return (
    <nav className="bk-tabs" aria-label="Booking pages">
      {tabs.map((tab) => (
        <NavLink
          key={tab.to}
          to={tab.to}
          // "end" makes "/bookings" active only on the list page, not on every booking page
          end
          title={"Made by " + tab.owner}
          className={({ isActive }) => (isActive ? "bk-tab bk-tab-active" : "bk-tab")}
        >
          {tab.label}
        </NavLink>
      ))}
    </nav>
  );
}
