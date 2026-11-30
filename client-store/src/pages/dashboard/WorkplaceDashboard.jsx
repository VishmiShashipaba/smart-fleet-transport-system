
import { useState, useEffect, useCallback } from "react";
import Navbar from "../../components/Navbar";
import Footer from "../../components/Footer";
import KPICard from "../../components/KPICard";
import Sidebar from "../../components/Sidebar";

import CreateBooking from "../booking/CreateBooking";
import Reports from "../reports/Reports";
import LiveTracking from "../live-tracking/LiveTracking";

import api from "../../services/api";

// Convert backend status into user-friendly status
const backendToUIStatus = {
  Pending: "Pending",
  Approved: "Confirmed",
  "Vehicle Assigned": "Confirmed",
  "In Transit": "In Transit",
  Completed: "Completed",
  Rejected: "Rejected",
};

// Convert backend booking data for display
const formatBooking = (booking) => ({
  id: booking._id,
  bookingCode: `BK-${String(booking._id).slice(-4).toUpperCase()}`,
  requester: booking.requester || "",
  store: booking.storeName || booking.store || "",
  route: `${booking.pickupLocation || booking.origin || booking.store} → ${booking.destination || booking.to}`,
  pickupLocation: booking.pickupLocation || booking.origin || "",
  destination: booking.destination || booking.to || "",
  date: booking.date || "",
  time: booking.time || "",
  cargoRequiredKg: booking.cargoRequiredKg ?? 0,
  vehicle: booking.vehicle || "Not Assigned",
  status: backendToUIStatus[booking.status] || booking.status || "Pending",
});

export default function WorkplaceDashboard() {
  const [activeTab, setActiveTab] = useState("Overview");
  const [bookings, setBookings] = useState([]);
  const [editingBooking, setEditingBooking] = useState(null);

  // TRIPS STATE
  const [trips, setTrips] = useState([]);
  const [tripsLoading, setTripsLoading] = useState(false);
  const [tripsError, setTripsError] = useState("");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  // GET BOOKINGS FROM DATABASE
  const fetchBookings = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/bookings");

      const records = Array.isArray(response.data.data)
        ? response.data.data
        : [];

      setBookings(records.map(formatBooking));
    } catch (err) {
      console.error("Failed to load bookings:", err);

      setError(
        err.response?.data?.message ||
          "Unable to load bookings. Please check the backend connection."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  // GET TRIPS FROM DATABASE
  const fetchTrips = useCallback(async () => {
    try {
      setTripsLoading(true);
      setTripsError("");

      const response = await api.get("/trips");

      const records = Array.isArray(response.data.data)
        ? response.data.data
        : [];

      setTrips(records);
    } catch (err) {
      console.error("Failed to load trips:", err);

      setTripsError(
        err.response?.data?.message ||
          "Unable to load trips. Please check the backend connection."
      );
    } finally {
      setTripsLoading(false);
    }
  }, []);

  // Load bookings when dashboard opens
  useEffect(() => {
    fetchBookings();
  }, [fetchBookings]);

  // Load trips when Trip Planning tab opens
  useEffect(() => {
    if (activeTab === "Trip Planning") {
      fetchTrips();
    }
  }, [activeTab, fetchTrips]);

  // Clear success message
  useEffect(() => {
    if (!message) return;

    const timer = window.setTimeout(() => {
      setMessage("");
    }, 3000);

    return () => window.clearTimeout(timer);
  }, [message]);

  // CREATE BOOKING IN DATABASE
  const handleCreateBooking = async (data) => {
    try {
      setSaving(true);
      setError("");
      setMessage("");

      const cargoWeight = Number(data.cargoRequiredKg);

      if (!Number.isFinite(cargoWeight) || cargoWeight < 0) {
        setError("Please enter a valid cargo weight.");
        return;
      }

      const bookingData = {
        requester: data.requester,
        store: data.store,
        pickupLocation: data.pickupLocation,
        destination: data.destination,
        date: data.date,
        time: data.time,
        cargoRequiredKg: cargoWeight,
        vehicle: data.vehicle?.trim() || "Not Assigned",
        status: "Pending",
      };

      await api.post("/bookings", bookingData);

      await fetchBookings();

      setActiveTab("Bookings");
      setMessage("Booking created successfully.");
    } catch (err) {
      console.error("Failed to create booking:", err);

      setError(
        err.response?.data?.message ||
          "Failed to create booking. Please try again."
      );
    } finally {
      setSaving(false);
    }
  };

  // OPEN EDIT FORM
  const handleEditBooking = (booking) => {
    if (booking.status === "Rejected" || booking.status === "Completed") {
      setError("This booking cannot be edited.");
      return;
    }

    setEditingBooking({
      ...booking,
      vehicle:
        booking.vehicle === "Not Assigned"
          ? ""
          : booking.vehicle,
    });

    setError("");
    setMessage("");
    setActiveTab("Edit Booking");
  };

  // UPDATE BOOKING IN DATABASE
  const handleUpdateBooking = async (data) => {
    if (!editingBooking?.id) return;

    try {
      setSaving(true);
      setError("");
      setMessage("");

      const cargoWeight = Number(data.cargoRequiredKg);

      if (!Number.isFinite(cargoWeight) || cargoWeight < 0) {
        setError("Please enter a valid cargo weight.");
        return;
      }

      const bookingData = {
        requester: data.requester,
        store: data.store,
        pickupLocation: data.pickupLocation,
        destination: data.destination,
        date: data.date,
        time: data.time,
        cargoRequiredKg: cargoWeight,
        vehicle: data.vehicle?.trim() || "Not Assigned",
      };

      await api.put(
        `/bookings/${editingBooking.id}`,
        bookingData
      );

      setEditingBooking(null);

      await fetchBookings();

      setActiveTab("Bookings");
      setMessage("Booking updated successfully.");
    } catch (err) {
      console.error("Failed to update booking:", err);

      setError(
        err.response?.data?.message ||
          "Failed to update booking. Please try again."
      );
    } finally {
      setSaving(false);
    }
  };

  // BOOKING STATUS STYLE
  const getStatusStyle = (status) => {
    if (status === "In Transit") {
      return "bg-blue-50 text-blue-700";
    }

    if (status === "Confirmed") {
      return "bg-[#cffafe] text-[#0e7490]";
    }

    if (status === "Pending") {
      return "bg-amber-50 text-amber-700";
    }

    if (status === "Completed") {
      return "bg-green-50 text-green-700";
    }

    if (status === "Rejected") {
      return "bg-red-50 text-red-700";
    }

    return "bg-slate-100 text-slate-600";
  };

  // TRIP STATUS STYLE
  const getTripStatusStyle = (status) => {
    if (status === "Planned") {
      return "bg-[#cffafe] text-[#0e7490]";
    }

    if (status === "In progress") {
      return "bg-blue-50 text-blue-700";
    }

    if (status === "Completed") {
      return "bg-green-50 text-green-700";
    }

    if (status === "Cancelled") {
      return "bg-red-50 text-red-700";
    }

    return "bg-slate-100 text-slate-600";
  };

  // BOOKING COUNTS
  const pendingCount = bookings.filter(
    (booking) => booking.status === "Pending"
  ).length;

  const confirmedCount = bookings.filter(
    (booking) => booking.status === "Confirmed"
  ).length;

  const activeTripCount = bookings.filter(
    (booking) => booking.status === "In Transit"
  ).length;

  // BOOKINGS TABLE
  const renderBookingsTable = () => (
    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 p-6">
        <div>
          <h2 className="text-lg font-bold text-[#083344]">
            {activeTab === "Overview" ? "Recent Bookings" : "My Bookings"}
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            View and manage your store transport requests.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={fetchBookings}
            disabled={loading}
            className="rounded-lg border border-[#0e7490] px-4 py-2.5 text-sm font-bold text-[#0e7490] transition hover:bg-[#f0fdff] disabled:opacity-50"
          >
            {loading ? "Loading..." : "↻ Refresh"}
          </button>

          {activeTab === "Overview" && (
            <button
              onClick={() => setActiveTab("Bookings")}
              className="text-sm font-bold text-[#0e7490] transition hover:text-[#083344]"
            >
              View All Bookings →
            </button>
          )}

          {activeTab === "Bookings" && (
            <button
              onClick={() => {
                setEditingBooking(null);
                setError("");
                setActiveTab("Create Booking");
              }}
              className="rounded-lg bg-[#0e7490] px-4 py-2.5 text-sm font-bold text-white transition hover:bg-[#083344]"
            >
              + New Booking
            </button>
          )}
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[900px] text-left text-sm">
          <thead className="bg-slate-50 text-xs uppercase text-slate-500">
            <tr>
              <th className="px-6 py-4">Booking ID</th>
              <th className="px-6 py-4">Route</th>
              <th className="px-6 py-4">Date</th>
              <th className="px-6 py-4">Cargo (kg)</th>
              <th className="px-6 py-4">Vehicle</th>
              <th className="px-6 py-4">Status</th>
              <th className="px-6 py-4">Actions</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100">
            {loading ? (
              <tr>
                <td
                  colSpan="7"
                  className="px-6 py-10 text-center text-slate-500"
                >
                  Loading bookings...
                </td>
              </tr>
            ) : (
              bookings.map((booking) => (
                <tr
                  key={booking.id}
                  className="transition hover:bg-slate-50"
                >
                  <td className="px-6 py-4 font-bold text-[#083344]">
                    {booking.bookingCode}
                  </td>

                  <td className="px-6 py-4 text-slate-600">
                    {booking.route}
                  </td>

                  <td className="px-6 py-4 text-slate-600">
                    {booking.date}
                  </td>

                  <td className="px-6 py-4 font-semibold text-slate-700">
                    {booking.cargoRequiredKg} kg
                  </td>

                  <td className="px-6 py-4 text-slate-600">
                    {booking.vehicle}
                  </td>

                  <td className="px-6 py-4">
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-bold ${getStatusStyle(
                        booking.status
                      )}`}
                    >
                      {booking.status}
                    </span>
                  </td>

                  <td className="px-6 py-4">
                    <button
                      onClick={() => handleEditBooking(booking)}
                      disabled={
                        booking.status === "Rejected" ||
                        booking.status === "Completed"
                      }
                      className="rounded-lg border border-[#0e7490] px-3 py-1.5 text-xs font-bold text-[#0e7490] transition hover:bg-[#0e7490] hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      Edit
                    </button>
                  </td>
                </tr>
              ))
            )}

            {!loading && bookings.length === 0 && (
              <tr>
                <td
                  colSpan="7"
                  className="px-6 py-10 text-center text-slate-500"
                >
                  No bookings available.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="border-t border-slate-100 px-6 py-4 text-sm text-slate-500">
        Showing {bookings.length} bookings
      </div>
    </section>
  );

  // TRIP PLANNING TABLE
  const renderTripPlanning = () => (
    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 p-6">
        <div>
          <h2 className="text-lg font-bold text-[#083344]">
            Admin Planned Trips
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            View transport trips planned by the administration.
          </p>
        </div>

        <button
          type="button"
          onClick={fetchTrips}
          disabled={tripsLoading}
          className="rounded-lg border border-[#0e7490] px-4 py-2.5 text-sm font-bold text-[#0e7490] transition hover:bg-[#f0fdff] disabled:opacity-50"
        >
          {tripsLoading ? "Loading..." : "↻ Refresh Trips"}
        </button>
      </div>

      {tripsError && (
        <div
          role="alert"
          className="m-6 rounded-lg border border-red-100 bg-red-50 px-4 py-3 text-sm font-medium text-red-700"
        >
          {tripsError}
        </div>
      )}

      <div className="overflow-x-auto">
        <table className="w-full min-w-[850px] text-left text-sm">
          <thead className="bg-slate-50 text-xs uppercase text-slate-500">
            <tr>
              <th className="px-6 py-4">Trip ID</th>
              <th className="px-6 py-4">Route</th>
              <th className="px-6 py-4">Date</th>
              <th className="px-6 py-4">Departure</th>
              <th className="px-6 py-4">Arrival</th>
              <th className="px-6 py-4">Vehicle</th>
              <th className="px-6 py-4">Status</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100">
            {tripsLoading ? (
              <tr>
                <td
                  colSpan="7"
                  className="px-6 py-10 text-center text-slate-500"
                >
                  Loading trips...
                </td>
              </tr>
            ) : trips.length > 0 ? (
              trips.map((trip) => (
                <tr
                  key={trip._id}
                  className="transition hover:bg-slate-50"
                >
                  <td className="px-6 py-4 font-bold text-[#083344]">
                    TR-{String(trip._id).slice(-4).toUpperCase()}
                  </td>

                  <td className="px-6 py-4 font-medium text-slate-700">
                    {trip.origin || "N/A"} → {trip.destination || "N/A"}
                  </td>

                  <td className="px-6 py-4 text-slate-600">
                    {trip.date || "N/A"}
                  </td>

                  <td className="px-6 py-4 text-slate-600">
                    {trip.departureTime || "N/A"}
                  </td>

                  <td className="px-6 py-4 text-slate-600">
                    {trip.arrivalTime || "N/A"}
                  </td>

                  <td className="px-6 py-4 font-medium text-slate-700">
                    {trip.vehicleId || "Not Assigned"}
                  </td>

                  <td className="px-6 py-4">
                    <span
                      className={`inline-block rounded-full px-3 py-1 text-xs font-bold ${getTripStatusStyle(
                        trip.status
                      )}`}
                    >
                      {trip.status || "Planned"}
                    </span>
                  </td>
                </tr>
              ))
            ) : (
              !tripsError && (
                <tr>
                  <td
                    colSpan="7"
                    className="px-6 py-12 text-center"
                  >
                    <div className="text-4xl">🚌</div>

                    <h3 className="mt-3 font-bold text-[#083344]">
                      No Trips Available
                    </h3>

                    <p className="mt-2 text-sm text-slate-500">
                      Trips created by the admin will appear here.
                    </p>
                  </td>
                </tr>
              )
            )}
          </tbody>
        </table>
      </div>

      <div className="border-t border-slate-100 px-6 py-4 text-sm text-slate-500">
        Showing {trips.length} trips
      </div>
    </section>
  );

  // MY ASSIGNED VEHICLES
  const assignedBookings = bookings.filter(
    (booking) =>
      booking.vehicle &&
      booking.vehicle !== "Not Assigned"
  );

  const renderAssignedVehicles = () => (
    <section className="space-y-5">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-[#083344]">
              My Assigned Vehicles
            </h2>

            <p className="mt-2 text-sm text-slate-500">
              View vehicles assigned to your store transport bookings.
            </p>
          </div>

          <button
            type="button"
            onClick={fetchBookings}
            disabled={loading}
            className="rounded-lg border border-[#0e7490] px-4 py-2 text-sm font-bold text-[#0e7490] transition hover:bg-[#f0fdff] disabled:opacity-50"
          >
            {loading ? "Loading..." : "↻ Refresh"}
          </button>
        </div>
      </div>

      {loading ? (
        <div className="rounded-xl border border-slate-200 bg-white p-10 text-center text-slate-500">
          Loading assigned vehicles...
        </div>
      ) : assignedBookings.length > 0 ? (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {assignedBookings.map((booking) => (
            <article
              key={booking.id}
              className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:shadow-md"
            >
              <div className="bg-cyan-950 p-5 text-white">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold uppercase tracking-wider text-cyan-200">
                    Assigned Vehicle
                  </span>

                  <span className="rounded-full bg-emerald-400/20 px-3 py-1 text-xs font-bold text-emerald-200">
                    Assigned
                  </span>
                </div>

                <div className="mt-4 flex items-center gap-3">
                  <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/10 text-2xl">
                    🚚
                  </span>

                  <div>
                    <h3 className="text-lg font-bold">
                      {booking.vehicle}
                    </h3>

                    <p className="text-xs text-cyan-200">
                      Booking: {booking.bookingCode}
                    </p>
                  </div>
                </div>
              </div>

              <div className="space-y-4 p-5">
                <div>
                  <p className="text-xs font-semibold uppercase text-slate-400">
                    Route
                  </p>

                  <p className="mt-1 font-semibold text-slate-800">
                    {booking.route}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-xs text-slate-400">Date</p>

                    <p className="mt-1 text-sm font-semibold text-slate-700">
                      {booking.date || "Not specified"}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-slate-400">Departure</p>

                    <p className="mt-1 text-sm font-semibold text-slate-700">
                      {booking.time || "Not specified"}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-slate-400">Cargo Weight</p>

                    <p className="mt-1 text-sm font-semibold text-slate-700">
                      {booking.cargoRequiredKg} kg
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-slate-400">Status</p>

                    <span
                      className={`mt-1 inline-block rounded-full px-3 py-1 text-xs font-bold ${getStatusStyle(
                        booking.status
                      )}`}
                    >
                      {booking.status}
                    </span>
                  </div>
                </div>

                <div className="border-t border-slate-100 pt-3">
                  <p className="text-xs text-slate-400">
                    Pickup Location
                  </p>

                  <p className="mt-1 text-sm font-semibold text-slate-700">
                    {booking.pickupLocation || booking.store}
                  </p>
                </div>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
          <div className="text-4xl">🚚</div>

          <h3 className="mt-4 text-base font-bold text-[#083344]">
            No Vehicles Assigned Yet
          </h3>

          <p className="mt-2 text-sm text-slate-500">
            Vehicles assigned by the admin will appear here.
          </p>
        </div>
      )}
    </section>
  );

  return (
    <div className="min-h-screen bg-white">
      <Navbar />

      <div className="flex min-h-[calc(100vh-64px)] bg-white">
        {/* USER SIDEBAR */}
        <div className="hidden md:block">
          <Sidebar
            activeItem={activeTab}
            onNavigate={(tab) => {
              setEditingBooking(null);
              setError("");
              setActiveTab(tab);
            }}
          />
        </div>

        {/* MAIN CONTENT */}
        <main className="min-w-0 flex-1 bg-white p-5 md:p-8">
          {/* NOTIFICATIONS */}
          {message && (
            <div className="mb-5 rounded-lg border border-emerald-100 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-700">
              ✓ {message}
            </div>
          )}

          {error && (
            <div
              role="alert"
              className="mb-5 rounded-lg border border-red-100 bg-red-50 px-4 py-3 text-sm font-medium text-red-700"
            >
              {error}
            </div>
          )}

          {/* CREATE BOOKING */}
          {activeTab === "Create Booking" && (
            <div className="relative">
              <CreateBooking
                onCancel={() => {
                  setError("");
                  setActiveTab("Bookings");
                }}
                onCreate={handleCreateBooking}
              />

              {saving && (
                <div className="absolute inset-0 flex items-center justify-center rounded-xl bg-white/70 text-sm font-semibold text-[#0e7490]">
                  Creating booking...
                </div>
              )}
            </div>
          )}

          {/* EDIT BOOKING */}
          {activeTab === "Edit Booking" && editingBooking && (
            <div className="relative">
              <CreateBooking
                key={editingBooking.id}
                initialData={{
                  requester: editingBooking.requester || "",
                  store: editingBooking.store || "",
                  pickupLocation: editingBooking.pickupLocation || "",
                  destination: editingBooking.destination || "",
                  date: editingBooking.date || "",
                  time: editingBooking.time || "",
                  cargoRequiredKg: editingBooking.cargoRequiredKg ?? 0,
                  vehicle:
                    editingBooking.vehicle === "Not Assigned"
                      ? ""
                      : editingBooking.vehicle || "",
                }}
                isEditing={true}
                onCancel={() => {
                  setEditingBooking(null);
                  setError("");
                  setActiveTab("Bookings");
                }}
                onCreate={handleUpdateBooking}
              />

              {saving && (
                <div className="absolute inset-0 flex items-center justify-center rounded-xl bg-white/70 text-sm font-semibold text-[#0e7490]">
                  Updating booking...
                </div>
              )}
            </div>
          )}

          {/* OTHER PAGES */}
          {activeTab !== "Create Booking" &&
            activeTab !== "Edit Booking" && (
              <>
                {/* PAGE HEADER */}
                <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <p className="text-sm font-medium text-[#0e7490]">
                      Workplace / Store Portal
                    </p>

                    <h1 className="mt-1 text-2xl font-extrabold text-[#083344] md:text-3xl">
                      {activeTab}
                    </h1>

                    <p className="mt-2 text-sm text-slate-500">
                      Manage your store transport activities in one place.
                    </p>
                  </div>

                  {/* USER PROFILE */}
                  <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 py-2 shadow-sm">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#cffafe] font-bold text-[#083344]">
                      SU
                    </div>

                    <div>
                      <p className="text-sm font-bold text-[#083344]">
                        Store User
                      </p>

                      <p className="text-xs text-slate-500">
                        Workplace Account
                      </p>
                    </div>
                  </div>
                </div>

                {/* OVERVIEW */}
                {activeTab === "Overview" && (
                  <>
                    {/* KPI CARDS */}
                    <div className="mb-8 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
                      <KPICard
                        label="Total Bookings"
                        value={bookings.length}
                        note="All store bookings"
                        tone="teal"
                        icon="▤"
                      />

                      <KPICard
                        label="Pending Requests"
                        value={String(pendingCount).padStart(2, "0")}
                        note="Waiting for approval"
                        tone="amber"
                        icon="◷"
                      />

                      <KPICard
                        label="Confirmed"
                        value={String(confirmedCount).padStart(2, "0")}
                        note="Approved bookings"
                        tone="blue"
                        icon="✓"
                      />

                      <KPICard
                        label="Active Trips"
                        value={String(activeTripCount).padStart(2, "0")}
                        note="Currently on the road"
                        tone="red"
                        icon="🚚"
                      />
                    </div>

                    {/* QUICK ACTIONS */}
                    <section className="mb-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                      <div>
                        <h2 className="text-lg font-bold text-[#083344]">
                          Quick Actions
                        </h2>

                        <p className="mt-1 text-sm text-slate-500">
                          Common transport activities
                        </p>
                      </div>

                      <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                        <button
                          onClick={() => {
                            setEditingBooking(null);
                            setError("");
                            setActiveTab("Create Booking");
                          }}
                          className="rounded-xl bg-[#0e7490] p-5 text-left text-white transition hover:bg-[#083344] hover:shadow-md"
                        >
                          <span className="text-2xl">＋</span>

                          <p className="mt-3 font-bold">
                            Create New Booking
                          </p>

                          <p className="mt-1 text-sm text-[#cffafe]">
                            Request a new vehicle
                          </p>
                        </button>

                        <button
                          onClick={() => setActiveTab("Bookings")}
                          className="rounded-xl border border-slate-200 bg-white p-5 text-left transition hover:border-[#0e7490] hover:bg-[#f0fdff]"
                        >
                          <span className="text-2xl text-[#0e7490]">▤</span>

                          <p className="mt-3 font-bold text-[#083344]">
                            View My Bookings
                          </p>

                          <p className="mt-1 text-sm text-slate-500">
                            Check and edit booking requests
                          </p>
                        </button>

                        <button
                          onClick={() => setActiveTab("Live Tracking")}
                          className="rounded-xl border border-slate-200 bg-white p-5 text-left transition hover:border-[#0e7490] hover:bg-[#f0fdff]"
                        >
                          <span className="text-2xl text-[#0e7490]">◎</span>

                          <p className="mt-3 font-bold text-[#083344]">
                            Track a Vehicle
                          </p>

                          <p className="mt-1 text-sm text-slate-500">
                            Follow active deliveries
                          </p>
                        </button>
                      </div>
                    </section>

                    {renderBookingsTable()}
                  </>
                )}

                {/* BOOKINGS */}
                {activeTab === "Bookings" && renderBookingsTable()}

                {/* TRIP PLANNING */}
                {activeTab === "Trip Planning" && renderTripPlanning()}

                {/* MY ASSIGNED VEHICLES */}
                {activeTab === "My Assigned Vehicles" &&
                  renderAssignedVehicles()}

                {/* LIVE TRACKING */}
                {activeTab === "Live Tracking" && <LiveTracking />}

                {/* REPORTS */}
                {activeTab === "Reports" && <Reports />}
              </>
            )}
        </main>
      </div>

      <Footer />
    </div>
  );
}
