// Booking Management page (Dashboard + Booking List)
// Made by: Oshani
// Sprint 1: designed the page, Sprint 3: added it to the team React app

import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import AdminLayout from "../../components/layout/AdminLayout";
import BookingTabs from "./BookingTabs";
import { stores, statusClass, dateText, pickupText, historyEntry } from "./bookingData";
import "./Booking.css";

// "bookings" and "setBookings" come from App.jsx,
// so this page, the Details page and the Activity Log all use the same list.
function BookingManagement({ bookings, setBookings }) {
  const navigate = useNavigate();
  const location = useLocation();

  // ---------- State (values that can change on the page) ----------
  const [statusFilter, setStatusFilter] = useState("All"); // which card / status is selected
  const [searchText, setSearchText] = useState(""); // text in the search box
  // Show the "New booking" popup or not.
  // It starts open when a teammate's "New booking" button sent us here.
  const [showForm, setShowForm] = useState(location.state?.openNewBooking === true);
  const [errorMessage, setErrorMessage] = useState(""); // error shown in the popup

  // Values typed in the "New booking" form
  const [newFrom, setNewFrom] = useState("Colombo Central");
  const [newTo, setNewTo] = useState("Kandy Branch");
  const [newRequestedBy, setNewRequestedBy] = useState("");
  const [newDate, setNewDate] = useState(dateText(0)); // pickup date (starts as today)
  const [newTime, setNewTime] = useState(""); // pickup time, e.g. "09:30"
  const [newCargo, setNewCargo] = useState("");

  // Clear that message from the address, so a page refresh does not open the popup again
  useEffect(() => {
    if (location.state?.openNewBooking) {
      navigate("/bookings", { replace: true });
    }
  }, []); // run only once, when the page opens

  // ---------- Count bookings for the summary cards ----------
  function countByStatus(status) {
    let count = 0;
    for (let i = 0; i < bookings.length; i++) {
      if (bookings[i].status === status) {
        count++;
      }
    }
    return count;
  }

  // Shows numbers like the design: 4 -> "04", 12 -> "12"
  function twoDigits(number) {
    if (number < 10) {
      return "0" + number;
    }
    return String(number);
  }

  // ---------- Filter the table by status and search text ----------
  const shownBookings = bookings.filter(function (booking) {
    // 1. check the status
    if (statusFilter !== "All" && booking.status !== statusFilter) {
      return false;
    }
    // 2. check the search text (booking ID, stores or requester)
    const text = (booking.id + " " + booking.from + " " + booking.to + " " + booking.requestedBy).toLowerCase();
    return text.includes(searchText.toLowerCase());
  });

  // The booking that is on the road now (for the "Live trip update" box)
  const liveTrip = bookings.find(function (booking) {
    return booking.status === "In transit";
  });

  // ---------- Approve button ----------
  // If the booking has a vehicle -> Confirmed, if not -> Needs vehicle
  function approveBooking(id) {
    const updatedList = bookings.map(function (booking) {
      if (booking.id === id) {
        let newStatus = "Needs vehicle";
        if (booking.vehicle !== "") {
          newStatus = "Confirmed";
        }
        // Save what happened in the booking history
        const record = historyEntry("Approved", "Status changed to " + newStatus);
        return { ...booking, status: newStatus, history: [...booking.history, record] };
      }
      return booking;
    });
    setBookings(updatedList);
  }

  // ---------- Reject button ----------
  // The booking is not accepted, so its status becomes Rejected
  function rejectBooking(id) {
    const updatedList = bookings.map(function (booking) {
      if (booking.id === id) {
        // Save what happened in the booking history
        const record = historyEntry("Rejected", "Status changed to Rejected");
        return { ...booking, status: "Rejected", history: [...booking.history, record] };
      }
      return booking;
    });
    setBookings(updatedList);
  }

  // ---------- Save button in the "New booking" popup ----------
  function saveNewBooking() {
    // Check the form before saving
    if (newRequestedBy === "" || newDate === "" || newTime === "") {
      setErrorMessage("Please enter who requested it and the pickup date and time.");
      return;
    }
    // Dates look like "2026-11-17", so we can compare them as text
    if (newDate < dateText(0)) {
      setErrorMessage("Pickup date cannot be in the past.");
      return;
    }
    if (newFrom === newTo) {
      setErrorMessage("Pickup store and destination store must be different.");
      return;
    }

    // Make the next booking ID, e.g. BK-1049
    const nextNumber = 1042 + bookings.length;

    const newBooking = {
      id: "BK-" + nextNumber,
      from: newFrom,
      to: newTo,
      requestedBy: newRequestedBy,
      pickupDate: newDate,
      pickupTime: newTime,
      vehicle: "",
      driver: "",
      status: "Pending",
      cargo: newCargo || "Not given",
      weight: "-",
      notes: [],
      history: [historyEntry("Created", "Requested by " + newRequestedBy)], // first history record
    };

    // Add the new booking to the top of the list
    setBookings([newBooking, ...bookings]);

    // Clear the form and close the popup
    setNewRequestedBy("");
    setNewDate(dateText(0));
    setNewTime("");
    setNewCargo("");
    setErrorMessage("");
    setShowForm(false);
    setStatusFilter("All");
  }

  function closeForm() {
    setShowForm(false);
    setErrorMessage("");
  }

  // ---------- What we show on the screen ----------
  return (
    <AdminLayout>
      <div className="bk-page">
        {/* Page title */}
        <p className="bk-small-text">OPERATIONS / BOOKINGS</p>
        {/* Tabs to move between the booking pages of our team */}
        <BookingTabs />
        <div className="bk-header">
          <div>
            <h1>Booking Management</h1>
            <p className="bk-sub-text">Review requests, track approval status and keep every store in sync.</p>
          </div>
          <div className="bk-buttons">
            {/* Small clock icon that opens the Booking Activity Log page */}
            <button
              className="bk-icon-btn"
              onClick={() => navigate("/bookings/activity")}
              aria-label="Booking activity log"
              title="Booking activity log"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M3 12a9 9 0 1 0 3-6.7" />
                <path d="M3 4v4h4" />
                <path d="M12 7v5l3 2" />
              </svg>
            </button>
            <button className="bk-dark-btn" onClick={() => setShowForm(true)}>
              + New booking
            </button>
          </div>
        </div>

        {/* Summary cards - click a card to filter the table */}
        <div className="bk-cards">
          <div className={statusFilter === "All" ? "bk-card active" : "bk-card"} onClick={() => setStatusFilter("All")}>
            <p>TOTAL BOOKINGS</p>
            <div className="bk-card-num">
              <h2>{twoDigits(bookings.length)}</h2>
              <span className="green-text">All stores</span>
            </div>
          </div>

          <div className={statusFilter === "Pending" ? "bk-card active" : "bk-card"} onClick={() => setStatusFilter("Pending")}>
            <p>AWAITING APPROVAL</p>
            <div className="bk-card-num">
              <h2>{twoDigits(countByStatus("Pending"))}</h2>
              <span className="orange-text">Needs review</span>
            </div>
          </div>

          <div className={statusFilter === "Confirmed" ? "bk-card active" : "bk-card"} onClick={() => setStatusFilter("Confirmed")}>
            <p>CONFIRMED</p>
            <div className="bk-card-num">
              <h2>{twoDigits(countByStatus("Confirmed"))}</h2>
              <span className="blue-text">Ready to dispatch</span>
            </div>
          </div>

          <div className={statusFilter === "Needs vehicle" ? "bk-card active" : "bk-card"} onClick={() => setStatusFilter("Needs vehicle")}>
            <p>UNASSIGNED</p>
            <div className="bk-card-num">
              <h2>{twoDigits(countByStatus("Needs vehicle"))}</h2>
              <span className="red-text">Vehicles needed</span>
            </div>
          </div>
        </div>

        {/* Booking list table */}
        <div className="bk-table-box">
          <div className="bk-table-top">
            <div>
              <h2>All bookings</h2>
              <p className="bk-sub-text">{bookings.length} requests across Colombo Central, Kandy and Galle</p>
            </div>

            <div className="bk-table-actions">
              <input
                type="text"
                placeholder="Search ID, route, requester"
                aria-label="Search bookings"
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
              />
              <select aria-label="Filter by status" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
                <option value="All">All statuses</option>
                <option value="Pending">Pending</option>
                <option value="Confirmed">Confirmed</option>
                <option value="In transit">In transit</option>
                <option value="Needs vehicle">Needs vehicle</option>
                <option value="Rejected">Rejected</option>
              </select>
            </div>
          </div>

          <table className="bk-table">
            <thead>
              <tr>
                <th>BOOKING / ROUTE</th>
                <th>STORE</th>
                <th>REQUESTED BY</th>
                <th>PICKUP</th>
                <th>VEHICLE</th>
                <th>STATUS</th>
                <th>ACTION</th>
              </tr>
            </thead>
            <tbody>
              {/* One row for each booking. Click a row to open its details. */}
              {shownBookings.map((booking) => (
                <tr key={booking.id} onClick={() => navigate("/bookings/" + booking.id)}>
                  <td>
                    <b>{booking.id}</b>
                    <br />
                    <span className="bk-route">{booking.from.split(" ")[0]} → {booking.to.split(" ")[0]}</span>
                  </td>
                  <td>{booking.from}</td>
                  <td>{booking.requestedBy}</td>
                  <td>{pickupText(booking)}</td>
                  <td>{booking.vehicle !== "" ? <b>{booking.vehicle}</b> : <span className="orange-text">Not assigned</span>}</td>
                  <td>
                    <span className={statusClass(booking.status)}>● {booking.status}</span>
                  </td>
                  <td>
                    {/* Pending bookings get Approve and Reject buttons, others get View */}
                    {booking.status === "Pending" ? (
                      <div className="bk-action-buttons">
                        <button
                          className="bk-orange-btn"
                          onClick={(e) => {
                            e.stopPropagation(); // stop the row click from opening the details page
                            approveBooking(booking.id);
                          }}
                        >
                          Approve
                        </button>
                        <button
                          className="bk-reject-btn"
                          onClick={(e) => {
                            e.stopPropagation(); // stop the row click from opening the details page
                            rejectBooking(booking.id);
                          }}
                        >
                          Reject
                        </button>
                      </div>
                    ) : (
                      // No onClick needed: clicking anywhere on the row opens the details
                      <button className="bk-light-btn">View</button>
                    )}
                  </td>
                </tr>
              ))}

              {/* Message when nothing matches the search */}
              {shownBookings.length === 0 && (
                <tr>
                  <td colSpan="7" className="bk-empty">
                    No bookings found. Try a different search or status.
                  </td>
                </tr>
              )}
            </tbody>
          </table>

          <p className="bk-table-bottom">
            Showing {shownBookings.length} of {bookings.length} bookings
          </p>
        </div>

        {/* Live trip update box - shows the booking that is on the road */}
        {liveTrip && (
          <div className="bk-box bk-live">
            <p className="green-text">● LIVE TRIP UPDATE</p>
            <h3>Current trip location ({liveTrip.id})</h3>
            <p className="bk-message">
              Vehicle <b>{liveTrip.vehicle}</b> is on the way to <b>{liveTrip.to}</b>.
            </p>
            <div className="bk-progress">
              <div className="bk-progress-fill"></div>
            </div>
            <div className="bk-progress-labels">
              <span>{liveTrip.from}</span>
              <b className="green-text">On the way</b>
              <span>{liveTrip.to}</span>
            </div>
          </div>
        )}
      </div>

      {/* "New booking" popup form */}
      {showForm && (
        <div className="bk-popup-bg" onClick={closeForm}>
          <div className="bk-popup" onClick={(e) => e.stopPropagation()}>
            <h3>Create goods transport booking</h3>
            <p className="bk-sub-text">Request store-to-store cargo delivery</p>

            <label>Pickup store</label>
            <select value={newFrom} onChange={(e) => setNewFrom(e.target.value)}>
              {stores.map((store) => (
                <option key={store}>{store}</option>
              ))}
            </select>

            <label>Destination store</label>
            <select value={newTo} onChange={(e) => setNewTo(e.target.value)}>
              {stores.map((store) => (
                <option key={store}>{store}</option>
              ))}
            </select>

            <label>Requested by (store manager)</label>
            <input type="text" placeholder="e.g. N. Perera" value={newRequestedBy} onChange={(e) => setNewRequestedBy(e.target.value)} />

            {/* Date and time side by side. The browser shows a calendar for type="date". */}
            <div className="bk-form-row">
              <div>
                <label htmlFor="new-date">Pickup date</label>
                <input id="new-date" type="date" min={dateText(0)} value={newDate} onChange={(e) => setNewDate(e.target.value)} />
              </div>
              <div>
                <label htmlFor="new-time">Pickup time</label>
                <input id="new-time" type="time" value={newTime} onChange={(e) => setNewTime(e.target.value)} />
              </div>
            </div>

            <label>Cargo / notes</label>
            <input type="text" placeholder="e.g. 8 sealed supply boxes" value={newCargo} onChange={(e) => setNewCargo(e.target.value)} />

            {errorMessage !== "" && <p className="bk-error">{errorMessage}</p>}

            <div className="bk-popup-buttons">
              <button className="bk-light-btn" onClick={closeForm}>Cancel</button>
              <button className="bk-dark-btn" onClick={saveNewBooking}>Save booking</button>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}

export default BookingManagement;
