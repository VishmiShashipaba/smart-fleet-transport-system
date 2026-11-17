// Tests for the Booking pages (Oshani - Sprint 3: Booking UI Testing)
// Run with: npm test

import { useState } from "react";
import { describe, it, expect } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { MemoryRouter, Routes, Route } from "react-router-dom";
import BookingManagement from "./BookingManagement";
import BookingDetails from "./BookingDetails";
import BookingActivity from "./BookingActivity";
import { sampleBookings, dateText } from "./bookingData";

// A small copy of App.jsx: keeps the booking list and shows my three booking pages
function TestApp() {
  const [bookings, setBookings] = useState(sampleBookings);
  return (
    <Routes>
      <Route path="/bookings" element={<BookingManagement bookings={bookings} setBookings={setBookings} />} />
      <Route path="/bookings/activity" element={<BookingActivity bookings={bookings} />} />
      <Route path="/bookings/:id" element={<BookingDetails bookings={bookings} setBookings={setBookings} />} />
    </Routes>
  );
}

// Open the app at a given address, e.g. "/bookings"
function openPage(address) {
  render(
    <MemoryRouter initialEntries={[address]}>
      <TestApp />
    </MemoryRouter>
  );
}

// Count the booking rows in the table (rows that start with "BK-")
function countRows() {
  return screen.queryAllByText(/^BK-\d+$/).length;
}

describe("Booking Management page", () => {
  it("shows all 7 bookings", () => {
    openPage("/bookings");
    expect(countRows()).toBe(7);
  });

  it("filters the table when a summary card is clicked", () => {
    openPage("/bookings");
    fireEvent.click(screen.getByText("AWAITING APPROVAL"));
    expect(countRows()).toBe(2); // BK-1047 and BK-1042 are Pending
  });

  it("searches by store name", () => {
    openPage("/bookings");
    fireEvent.change(screen.getByLabelText("Search bookings"), { target: { value: "Galle" } });
    expect(countRows()).toBe(4);
  });

  it("shows a message when nothing is found", () => {
    openPage("/bookings");
    fireEvent.change(screen.getByLabelText("Search bookings"), { target: { value: "xyz" } });
    expect(screen.getByText(/No bookings found/)).toBeTruthy();
  });

  it("approves a pending booking", () => {
    openPage("/bookings");
    fireEvent.click(screen.getAllByText("Approve")[0]); // BK-1047 has no vehicle
    expect(screen.getAllByText("Approve").length).toBe(1); // only one Pending left
  });

  it("rejects a pending booking", () => {
    openPage("/bookings");
    fireEvent.click(screen.getAllByText("Reject")[0]); // reject BK-1047
    expect(screen.getAllByText("Reject").length).toBe(1); // only one Pending left
    expect(screen.getByText("● Rejected")).toBeTruthy(); // the status badge changed
  });

  it("does not open the details page when Reject is clicked", () => {
    openPage("/bookings");
    fireEvent.click(screen.getAllByText("Reject")[0]);
    expect(screen.getByText("Booking Management")).toBeTruthy(); // still on the list page
  });

  it("does not save a new booking with empty fields", () => {
    openPage("/bookings");
    fireEvent.click(screen.getByText("+ New booking"));
    fireEvent.click(screen.getByText("Save booking"));
    expect(screen.getByText(/Please enter who requested it/)).toBeTruthy();
  });

  it("adds a new booking to the top of the table", () => {
    openPage("/bookings");
    fireEvent.click(screen.getByText("+ New booking"));
    fireEvent.change(screen.getByPlaceholderText("e.g. N. Perera"), { target: { value: "S. Fernando" } });
    fireEvent.change(screen.getByLabelText("Pickup date"), { target: { value: dateText(1) } }); // tomorrow
    fireEvent.change(screen.getByLabelText("Pickup time"), { target: { value: "10:00" } });
    fireEvent.click(screen.getByText("Save booking"));
    expect(screen.getByText("BK-1049")).toBeTruthy();
    expect(countRows()).toBe(8);
    expect(screen.getByText("Tomorrow, 10:00")).toBeTruthy(); // the date is shown in an easy way
  });

  it("does not save a new booking with a past date", () => {
    openPage("/bookings");
    fireEvent.click(screen.getByText("+ New booking"));
    fireEvent.change(screen.getByPlaceholderText("e.g. N. Perera"), { target: { value: "S. Fernando" } });
    fireEvent.change(screen.getByLabelText("Pickup date"), { target: { value: dateText(-1) } }); // yesterday
    fireEvent.change(screen.getByLabelText("Pickup time"), { target: { value: "10:00" } });
    fireEvent.click(screen.getByText("Save booking"));
    expect(screen.getByText("Pickup date cannot be in the past.")).toBeTruthy();
    expect(countRows()).toBe(7); // nothing was added
  });
});

describe("Booking Details page", () => {
  it("shows the details of the booking in the address", () => {
    openPage("/bookings/BK-1048");
    expect(screen.getByText("Booking Details")).toBeTruthy();
    expect(screen.getByText("8 sealed supply boxes")).toBeTruthy();
  });

  it("shows a message for a wrong booking ID", () => {
    openPage("/bookings/BK-9999");
    expect(screen.getByText("Booking not found")).toBeTruthy();
  });

  it("assigns a vehicle and driver", () => {
    openPage("/bookings/BK-1045");
    fireEvent.click(screen.getByText("Assign vehicle"));
    fireEvent.click(screen.getByText("Confirm assignment"));
    expect(screen.getByText("Vehicle WP CAB 4821 and driver S. Kumara assigned.", { exact: false })).toBeTruthy();
  });

  it("edits the pickup date and time", () => {
    openPage("/bookings/BK-1043");
    fireEvent.click(screen.getByText("Edit booking"));
    fireEvent.change(screen.getByLabelText("Pickup date"), { target: { value: dateText(1) } }); // tomorrow
    fireEvent.change(screen.getByLabelText("Pickup time"), { target: { value: "17:45" } });
    fireEvent.click(screen.getByText("Save changes"));
    expect(screen.getAllByText("Tomorrow, 17:45").length).toBeGreaterThan(0); // shown on the page
  });

  it("hides Assign vehicle for a rejected booking", () => {
    openPage("/bookings");
    fireEvent.click(screen.getAllByText("Reject")[0]); // reject BK-1047
    fireEvent.click(screen.getByText("BK-1047")); // open its details page
    expect(screen.getByText("Booking Details")).toBeTruthy();
    expect(screen.queryByText("Assign vehicle")).toBeNull();
  });

  it("adds a dispatcher note", () => {
    openPage("/bookings/BK-1045");
    fireEvent.click(screen.getByText("+ Add a note"));
    fireEvent.change(document.querySelector("textarea"), { target: { value: "Call store before arrival." } });
    fireEvent.click(screen.getByText("Add note"));
    expect(screen.getByText("Call store before arrival.", { exact: false })).toBeTruthy();
  });
});

// Get the text of the first row in the table body (the newest activity record)
function firstRowText() {
  return document.querySelector("tbody tr").textContent;
}

describe("Booking Activity Log page", () => {
  it("opens from the clock icon on the Booking Management page", () => {
    openPage("/bookings");
    fireEvent.click(screen.getByLabelText("Booking activity log"));
    expect(screen.getByText("Booking Activity Log")).toBeTruthy();
    expect(screen.getByText("18 records for 7 bookings")).toBeTruthy(); // all sample records
  });

  it("adds a record when a booking is approved", () => {
    openPage("/bookings");
    fireEvent.click(screen.getAllByText("Approve")[0]); // approve BK-1047
    fireEvent.click(screen.getByLabelText("Booking activity log"));
    // The newest record is at the top
    expect(firstRowText()).toContain("BK-1047");
    expect(firstRowText()).toContain("Approved");
    expect(firstRowText()).toContain("Status changed to Needs vehicle");
  });

  it("filters the records by action", () => {
    openPage("/bookings");
    fireEvent.click(screen.getAllByText("Reject")[0]); // reject BK-1047
    fireEvent.click(screen.getByLabelText("Booking activity log"));
    fireEvent.change(screen.getByLabelText("Filter by action"), { target: { value: "Rejected" } });
    expect(countRows()).toBe(1); // only the rejected booking
    expect(firstRowText()).toContain("BK-1047");
  });

  it("searches the records by booking ID", () => {
    openPage("/bookings/activity");
    fireEvent.change(screen.getByLabelText("Search activity"), { target: { value: "BK-1046" } });
    expect(countRows()).toBe(4); // BK-1046 has 4 sample records
  });

  it("opens the booking when a record is clicked", () => {
    openPage("/bookings/activity");
    fireEvent.change(screen.getByLabelText("Search activity"), { target: { value: "BK-1043" } });
    fireEvent.click(screen.getAllByText("BK-1043")[0]); // click the row
    expect(screen.getByText("Booking Details")).toBeTruthy();
    expect(screen.getByText("Office supplies")).toBeTruthy(); // BK-1043's cargo
  });
});
