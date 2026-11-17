// Booking Activity Log page
// Made by: Oshani
// Shows everything that happened to the bookings (created, approved, rejected,
// vehicle assigned, edited, note added), newest first.
// Opens from the clock icon on the Booking Management page. Address: /bookings/activity
// (This is different from Hansani's Booking History page, which lists finished bookings.)

import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import AdminLayout from "../../components/layout/AdminLayout";
import BookingTabs from "./BookingTabs";
import { historyTimeText } from "./bookingData";
import "./Booking.css";

// The kinds of records we can have (used for the filter dropdown)
const actions = ["Created", "Approved", "Rejected", "Vehicle assigned", "Edited", "Note added"];

// Makes a class name for the action badge, e.g. "Vehicle assigned" -> "status action-vehicle-assigned"
function actionClass(action) {
  return "status action-" + action.toLowerCase().replace(" ", "-");
}

// "bookings" comes from App.jsx, so this page sees the same list as the other booking pages
function BookingActivity({ bookings }) {
  const navigate = useNavigate();

  // ---------- State ----------
  const [actionFilter, setActionFilter] = useState("All"); // which action is selected
  const [searchText, setSearchText] = useState(""); // text in the search box

  // ---------- Put the history of every booking into one list ----------
  const allRecords = [];
  for (let i = 0; i < bookings.length; i++) {
    const booking = bookings[i];
    for (let j = 0; j < booking.history.length; j++) {
      allRecords.push({
        ...booking.history[j],
        bookingId: booking.id,
        route: booking.from.split(" ")[0] + " → " + booking.to.split(" ")[0],
      });
    }
  }

  // Newest record first
  allRecords.sort(function (a, b) {
    return new Date(b.time) - new Date(a.time);
  });

  // ---------- Filter by action and search text ----------
  const shownRecords = allRecords.filter(function (record) {
    // 1. check the action
    if (actionFilter !== "All" && record.action !== actionFilter) {
      return false;
    }
    // 2. check the search text (booking ID, route or details)
    const text = (record.bookingId + " " + record.route + " " + record.detail).toLowerCase();
    return text.includes(searchText.toLowerCase());
  });

  // ---------- What we show on the screen ----------
  return (
    <AdminLayout>
      <div className="bk-page">
        {/* Page title */}
        <p className="bk-small-text">OPERATIONS / BOOKINGS / ACTIVITY LOG</p>
        {/* Tabs to move between the booking pages of our team */}
        <BookingTabs />
        <div className="bk-header">
          <div>
            <h1>Booking Activity Log</h1>
            <p className="bk-sub-text">Every change made to the bookings, with the time it happened.</p>
          </div>
        </div>

        <div className="bk-back-row">
          <Link to="/bookings" className="bk-back">← Back to bookings</Link>
        </div>

        {/* Activity table */}
        <div className="bk-table-box">
          <div className="bk-table-top">
            <div>
              <h2>All activity</h2>
              <p className="bk-sub-text">
                {allRecords.length} records for {bookings.length} bookings
              </p>
            </div>

            <div className="bk-table-actions">
              <input
                type="text"
                placeholder="Search ID, route, details"
                aria-label="Search activity"
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
              />
              <select aria-label="Filter by action" value={actionFilter} onChange={(e) => setActionFilter(e.target.value)}>
                <option value="All">All actions</option>
                {actions.map((action) => (
                  <option key={action} value={action}>
                    {action}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <table className="bk-table">
            <thead>
              <tr>
                <th>TIME</th>
                <th>BOOKING</th>
                <th>ACTION</th>
                <th>DETAILS</th>
              </tr>
            </thead>
            <tbody>
              {/* One row for each record. Click a row to open that booking. */}
              {shownRecords.map((record, index) => (
                <tr key={record.bookingId + "-" + index} onClick={() => navigate("/bookings/" + record.bookingId)}>
                  <td className="bk-nowrap">{historyTimeText(record.time)}</td>
                  <td>
                    <b>{record.bookingId}</b>
                    <br />
                    <span className="bk-route">{record.route}</span>
                  </td>
                  <td>
                    <span className={actionClass(record.action)}>{record.action}</span>
                  </td>
                  <td>{record.detail}</td>
                </tr>
              ))}

              {/* Message when nothing matches the search */}
              {shownRecords.length === 0 && (
                <tr>
                  <td colSpan="4" className="bk-empty">
                    No activity found. Try a different search or action.
                  </td>
                </tr>
              )}
            </tbody>
          </table>

          <p className="bk-table-bottom">
            Showing {shownRecords.length} of {allRecords.length} records
          </p>
        </div>
      </div>
    </AdminLayout>
  );
}

export default BookingActivity;
