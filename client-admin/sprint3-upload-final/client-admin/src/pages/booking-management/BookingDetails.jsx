// Booking Details page
// Made by: Oshani
// Opens when you click a booking in the Booking Management table.
// The address looks like /bookings/BK-1048

import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import AdminLayout from "../../components/layout/AdminLayout";
import { stores, vehicles, drivers, statusClass, dateText, pickupText, historyEntry } from "./bookingData";
import "./Booking.css";

function BookingDetails({ bookings, setBookings }) {
  // Read the booking ID from the address, e.g. "BK-1048"
  const { id } = useParams();

  // Find that booking in the list
  const booking = bookings.find((item) => item.id === id);

  // ---------- State ----------
  const [openPopup, setOpenPopup] = useState(""); // "", "edit", "assign" or "note"
  const [errorMessage, setErrorMessage] = useState("");

  // Values in the "Edit booking" form
  const [editTo, setEditTo] = useState("");
  const [editDate, setEditDate] = useState(""); // pickup date, e.g. "2026-11-17"
  const [editTime, setEditTime] = useState(""); // pickup time, e.g. "09:30"
  const [editCargo, setEditCargo] = useState("");

  // Values in the "Assign vehicle" form
  const [chosenVehicle, setChosenVehicle] = useState(vehicles[0]);
  const [chosenDriver, setChosenDriver] = useState(drivers[0]);

  // Value in the "Add note" form
  const [noteText, setNoteText] = useState("");

  // If the ID is wrong, show a message instead of the page
  if (!booking) {
    return (
      <AdminLayout>
        <div className="bk-page">
          <h1>Booking not found</h1>
          <p className="bk-sub-text">There is no booking with the ID {id}.</p>
          <Link to="/bookings" className="bk-back">← Back to bookings</Link>
        </div>
      </AdminLayout>
    );
  }

  // ---------- Helper: change one booking in the list ----------
  // "action" and "detail" are saved in the booking history, e.g. ("Note added", "Call the store")
  function updateThisBooking(changes, action, detail) {
    const record = historyEntry(action, detail);
    const updatedList = bookings.map(function (item) {
      if (item.id === booking.id) {
        return { ...item, ...changes, history: [...item.history, record] };
      }
      return item;
    });
    setBookings(updatedList);
  }

  function closePopup() {
    setOpenPopup("");
    setErrorMessage("");
  }

  // ---------- Edit booking ----------
  function openEditPopup() {
    // Fill the form with the current values
    setEditTo(booking.to);
    setEditDate(booking.pickupDate);
    setEditTime(booking.pickupTime);
    setEditCargo(booking.cargo);
    setOpenPopup("edit");
  }

  function saveEdit() {
    if (editDate === "" || editTime === "") {
      setErrorMessage("Please enter the pickup date and time.");
      return;
    }
    // Dates look like "2026-11-17", so we can compare them as text
    if (editDate < dateText(0)) {
      setErrorMessage("Pickup date cannot be in the past.");
      return;
    }
    if (editTo === booking.from) {
      setErrorMessage("Destination cannot be the same as the pickup store.");
      return;
    }
    // Write down only the things that really changed, for the history
    const newValues = { ...booking, to: editTo, pickupDate: editDate, pickupTime: editTime, cargo: editCargo };
    const changed = [];
    if (editTo !== booking.to) {
      changed.push("Destination: " + booking.to + " → " + editTo);
    }
    if (editDate !== booking.pickupDate || editTime !== booking.pickupTime) {
      changed.push("Pickup: " + pickupText(booking) + " → " + pickupText(newValues));
    }
    if (editCargo !== booking.cargo) {
      changed.push("Cargo: " + editCargo);
    }

    // If nothing changed, just close the popup
    if (changed.length > 0) {
      updateThisBooking(
        { to: editTo, pickupDate: editDate, pickupTime: editTime, cargo: editCargo },
        "Edited",
        changed.join(" · ")
      );
    }
    closePopup();
  }

  // ---------- Assign vehicle ----------
  function saveVehicle() {
    // Keep "In transit" if the trip already started, otherwise it becomes Confirmed
    let newStatus = "Confirmed";
    if (booking.status === "In transit") {
      newStatus = "In transit";
    }
    const newNote = "Vehicle " + chosenVehicle + " and driver " + chosenDriver + " assigned.";
    updateThisBooking(
      {
        vehicle: chosenVehicle,
        driver: chosenDriver,
        status: newStatus,
        notes: [...booking.notes, newNote],
      },
      "Vehicle assigned",
      chosenVehicle + " with driver " + chosenDriver
    );
    closePopup();
  }

  // ---------- Add note ----------
  function saveNote() {
    if (noteText === "") {
      setErrorMessage("Please write a note first.");
      return;
    }
    updateThisBooking({ notes: [...booking.notes, noteText] }, "Note added", noteText);
    setNoteText("");
    closePopup();
  }

  // ---------- What we show on the screen ----------
  return (
    <AdminLayout>
      <div className="bk-page">
        {/* Page title and buttons */}
        <p className="bk-small-text">OPERATIONS / BOOKINGS / {booking.id}</p>
        <div className="bk-header">
          <div>
            <h1>Booking Details</h1>
            <p className="bk-sub-text">Review the request, confirm the route and assign the right transport.</p>
          </div>
          <div className="bk-buttons">
            <button className="bk-light-btn" onClick={openEditPopup}>Edit booking</button>
            {/* A rejected booking cannot get a vehicle */}
            {booking.status !== "Rejected" && (
              <button className="bk-dark-btn" onClick={() => setOpenPopup("assign")}>Assign vehicle</button>
            )}
          </div>
        </div>

        <div className="bk-back-row">
          <Link to="/bookings" className="bk-back">← Back to bookings</Link>
          <span className={statusClass(booking.status)}>● {booking.status}</span>
        </div>

        <div className="bk-details">
          {/* ===== Left side ===== */}
          <div>
            {/* Main booking info */}
            <div className="bk-box">
              <p className="bk-sub-text">{booking.id}</p>
              <h2>{booking.from} → {booking.to}</h2>
              <p className="bk-sub-text">Store goods transfer · Requested by {booking.requestedBy}</p>
              <div className="bk-info-row">
                <div>
                  <p className="bk-label">PICKUP</p>
                  <b>{pickupText(booking)}</b>
                </div>
                <div>
                  <p className="bk-label">DESTINATION</p>
                  <b>{booking.to}</b>
                </div>
                <div>
                  <p className="bk-label">CARGO LOAD</p>
                  <b>{booking.weight}</b>
                </div>
              </div>
            </div>

            {/* Simple route drawing (from my Sprint 1 design) */}
            <div className="bk-box">
              <h3>Route and trip plan</h3>
              <div className="bk-map">
                <svg width="100%" height="70" viewBox="0 0 500 70" preserveAspectRatio="none">
                  <path d="M 18 50 C 110 12, 160 50, 245 24 C 330 2, 385 66, 482 24" fill="none" stroke="#4d9b86" strokeWidth="2.2" strokeDasharray="5,5" />
                  <circle cx="18" cy="50" r="5" fill="#1c7c54" />
                  <circle cx="482" cy="24" r="5" fill="#f59e0b" />
                </svg>
                <div className="bk-map-labels">
                  <span>{booking.from}</span>
                  <span>{booking.to}</span>
                </div>
              </div>
            </div>

            {/* Request information */}
            <div className="bk-box">
              <h3>Request information</h3>
              <div className="bk-info-row">
                <div>
                  <p className="bk-label">REQUESTED BY</p>
                  <b>{booking.requestedBy}</b>
                  <p className="bk-sub-text">Store manager · {booking.from}</p>
                </div>
                <div>
                  <p className="bk-label">CARGO / NOTES</p>
                  <b>{booking.cargo}</b>
                </div>
              </div>
            </div>
          </div>

          {/* ===== Right side ===== */}
          <div>
            {/* Vehicle and driver */}
            <div className="bk-box">
              <h3>Assigned transport</h3>
              {booking.status === "Rejected" ? (
                // A rejected booking does not need a vehicle or a driver
                <p className="bk-sub-text">Not needed – this booking was rejected.</p>
              ) : (
                <>
                  <p className="bk-label">VEHICLE</p>
                  {booking.vehicle !== "" ? <b className="bk-big">{booking.vehicle}</b> : <p className="red-text">Not assigned yet</p>}
                  <p className="bk-label">DRIVER</p>
                  {booking.driver !== "" ? <b>{booking.driver}</b> : <p className="bk-sub-text">Not assigned yet</p>}
                </>
              )}
            </div>

            {/* Timeline */}
            <div className="bk-box">
              <h3>Booking timeline</h3>
              <div className="bk-time-row">
                <span>Request submitted</span>
                <span className="green-text">Done</span>
              </div>
              {booking.status === "Rejected" ? (
                // A rejected booking stops here
                <div className="bk-time-row">
                  <span>Request reviewed</span>
                  <span className="red-text">Rejected</span>
                </div>
              ) : (
                <>
                  <div className="bk-time-row">
                    <span>Vehicle and driver assigned</span>
                    {booking.vehicle !== "" ? <span className="green-text">Done</span> : <span className="bk-sub-text">Waiting</span>}
                  </div>
                  <div className="bk-time-row">
                    <span>Trip starts at {pickupText(booking)}</span>
                    {booking.status === "In transit" ? <span className="green-text">Started</span> : <span className="orange-text">Upcoming</span>}
                  </div>
                </>
              )}
            </div>

            {/* Dispatcher notes */}
            <div className="bk-box bk-note-box">
              <h3>Dispatcher notes</h3>
              {booking.notes.length === 0 && <p className="bk-sub-text">No notes yet.</p>}
              {booking.notes.map((note, index) => (
                <p key={index}>• {note}</p>
              ))}
              <button className="bk-link-btn" onClick={() => setOpenPopup("note")}>+ Add a note</button>
            </div>
          </div>
        </div>
      </div>

      {/* ===== Popups ===== */}
      {openPopup !== "" && (
        <div className="bk-popup-bg" onClick={closePopup}>
          <div className="bk-popup" onClick={(e) => e.stopPropagation()}>
            {/* Edit booking popup */}
            {openPopup === "edit" && (
              <>
                <h3>Edit booking details</h3>
                <label>Destination store</label>
                <select value={editTo} onChange={(e) => setEditTo(e.target.value)}>
                  {stores.map((store) => (
                    <option key={store}>{store}</option>
                  ))}
                </select>
                {/* Date and time side by side. The browser shows a calendar for type="date". */}
                <div className="bk-form-row">
                  <div>
                    <label htmlFor="edit-date">Pickup date</label>
                    <input id="edit-date" type="date" min={dateText(0)} value={editDate} onChange={(e) => setEditDate(e.target.value)} />
                  </div>
                  <div>
                    <label htmlFor="edit-time">Pickup time</label>
                    <input id="edit-time" type="time" value={editTime} onChange={(e) => setEditTime(e.target.value)} />
                  </div>
                </div>
                <label>Cargo / notes</label>
                <input type="text" value={editCargo} onChange={(e) => setEditCargo(e.target.value)} />
              </>
            )}

            {/* Assign vehicle popup */}
            {openPopup === "assign" && (
              <>
                <h3>Assign vehicle and driver</h3>
                <label>Vehicle</label>
                <select value={chosenVehicle} onChange={(e) => setChosenVehicle(e.target.value)}>
                  {vehicles.map((vehicle) => (
                    <option key={vehicle}>{vehicle}</option>
                  ))}
                </select>
                <label>Driver</label>
                <select value={chosenDriver} onChange={(e) => setChosenDriver(e.target.value)}>
                  {drivers.map((driver) => (
                    <option key={driver}>{driver}</option>
                  ))}
                </select>
              </>
            )}

            {/* Add note popup */}
            {openPopup === "note" && (
              <>
                <h3>Add a dispatcher note</h3>
                <label>Note</label>
                <textarea rows="3" value={noteText} onChange={(e) => setNoteText(e.target.value)}></textarea>
              </>
            )}

            {errorMessage !== "" && <p className="bk-error">{errorMessage}</p>}

            <div className="bk-popup-buttons">
              <button className="bk-light-btn" onClick={closePopup}>Cancel</button>
              {openPopup === "edit" && <button className="bk-dark-btn" onClick={saveEdit}>Save changes</button>}
              {openPopup === "assign" && <button className="bk-dark-btn" onClick={saveVehicle}>Confirm assignment</button>}
              {openPopup === "note" && <button className="bk-dark-btn" onClick={saveNote}>Add note</button>}
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}

export default BookingDetails;
