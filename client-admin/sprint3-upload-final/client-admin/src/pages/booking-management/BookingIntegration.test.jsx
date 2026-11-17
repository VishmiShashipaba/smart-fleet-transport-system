// Integration tests for the Booking module (Oshani - Sprint 3: Booking Module Integration)
// They check that the booking pages from Oshani, Oditha and Hansani work together in the team app.
// Run with: npm test

import { describe, it, expect, beforeEach, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import App from "../../App";
import { AuthProvider } from "../../context/AuthContext";

// Open the real team app at a given address (with login support, like main.jsx)
function openApp(address) {
  render(
    <MemoryRouter initialEntries={[address]}>
      <AuthProvider>
        <App />
      </AuthProvider>
    </MemoryRouter>
  );
}

// A small "fake" localStorage for the tests.
// (Newer Node.js versions have their own localStorage that does not work in tests,
// so we give the app a simple one that keeps values in memory.)
function fakeLocalStorage() {
  const store = {};
  return {
    getItem: (key) => (key in store ? store[key] : null),
    setItem: (key, value) => { store[key] = String(value); },
    removeItem: (key) => { delete store[key]; },
    clear: () => { for (const key in store) delete store[key]; },
  };
}

// Start every test logged out, with an empty localStorage
beforeEach(() => {
  vi.stubGlobal("localStorage", fakeLocalStorage());
});

describe("Booking module integration", () => {
  it("shows the booking tabs on the dashboard page", () => {
    openApp("/bookings");
    expect(screen.getByRole("link", { name: "Dashboard & List" })).toBeTruthy();
    expect(screen.getByRole("link", { name: "Filters & Approval" })).toBeTruthy();
    expect(screen.getByRole("link", { name: "Status" })).toBeTruthy();
    expect(screen.getByRole("link", { name: "History" })).toBeTruthy();
  });

  it("opens Oditha's Filters & Approval page from the tabs", () => {
    openApp("/bookings");
    fireEvent.click(screen.getByRole("link", { name: "Filters & Approval" }));
    expect(screen.getAllByText("Review & Approve").length).toBeGreaterThan(0);
  });

  it("opens Hansani's Booking Status page from the tabs", () => {
    openApp("/bookings");
    fireEvent.click(screen.getByRole("link", { name: "Status" }));
    expect(screen.getByText("Booking Status & Tracking")).toBeTruthy();
  });

  it("opens Hansani's Booking History page from the tabs", () => {
    openApp("/bookings");
    fireEvent.click(screen.getByRole("link", { name: "History" }));
    expect(screen.getAllByText(/History/).length).toBeGreaterThan(1);
  });

  it("keeps the team sidebar on the teammates' pages", () => {
    openApp("/bookings/status");
    expect(screen.getByText("Live tracking")).toBeTruthy();
    expect(screen.getByRole("link", { name: "Bookings" })).toBeTruthy();
  });

  it("goes back to the dashboard from a teammate's page", () => {
    openApp("/bookings/history");
    fireEvent.click(screen.getByRole("link", { name: "Dashboard & List" }));
    expect(screen.getByText("Booking Management")).toBeTruthy();
  });

  it("opens my Activity Log from the clock icon, with the tabs on top", () => {
    openApp("/bookings");
    fireEvent.click(screen.getByLabelText("Booking activity log"));
    expect(screen.getByText("Booking Activity Log")).toBeTruthy();
    expect(screen.getByRole("link", { name: "History" })).toBeTruthy(); // tabs are still there
  });

  it("keeps my Activity Log and Hansani's History as two different pages", () => {
    openApp("/bookings/history");
    expect(screen.queryByText("Booking Activity Log")).toBeNull(); // the History tab is Hansani's page
  });

  it("opens my New booking form from Hansani's New booking button", () => {
    openApp("/bookings/status");
    fireEvent.click(screen.getByText("+ New booking"));
    expect(screen.getByText("Create goods transport booking")).toBeTruthy(); // my popup is open
  });

  it("opens my New booking form from Oditha's New booking button", () => {
    openApp("/bookings/approvals");
    fireEvent.click(screen.getByText("New booking"));
    expect(screen.getByText("Create goods transport booking")).toBeTruthy();
  });
});

describe("Login and Home page", () => {
  it("shows an error for a wrong password", () => {
    openApp("/login");
    fireEvent.change(screen.getByPlaceholderText("you@company.com"), { target: { value: "admin@smartfleet.com" } });
    fireEvent.change(screen.getByPlaceholderText("••••••••"), { target: { value: "wrong" } });
    fireEvent.click(screen.getByText("Sign in"));
    expect(screen.getByText("Invalid email or password")).toBeTruthy();
  });
});
