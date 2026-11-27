
import React, { useState, useEffect, useCallback } from "react";
import { BookingBadge, StatCard } from "./BookingShared";
import {
  getAllBookings,
  updateBooking,
} from "../../services/bookingService";

const backendToUIStatus = {
  Pending: "Waiting for Approval",
  Approved: "Confirmed",
  "Vehicle Assigned": "Confirmed",
  "In Transit": "On the Way",
  Completed: "Completed",
  Rejected: "Rejected",
};

const uiToBackendStatus = {
  "Waiting for Approval": "Pending",
  Confirmed: "Approved",
  "On the Way": "In Transit",
  "Needs Vehicle": "Pending",
  Completed: "Completed",
  Rejected: "Rejected",
};

const formatPickup = (date, time) => {
  if (!date) return "Not available";

  const formattedDate = new Date(`${date}T00:00:00`).toLocaleDateString(
    "en-GB",
    {
      day: "2-digit",
      month: "short",
      year: "numeric",
    }
  );

  return `${formattedDate}, ${time || ""}`;
};

export default function BookingStatus() {
  const [bookings, setBookings] = useState([]);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);

  // Fetch bookings from backend
  const fetchBookings = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getAllBookings();

      const records = Array.isArray(response.data)
        ? response.data
        : [];

      const formattedBookings = records.map((booking) => ({
        id: booking._id,
        bookingCode: `BK-${String(booking._id).slice(-4).toUpperCase()}`,
        route: `${booking.pickupLocation || booking.origin || booking.store} → ${booking.destination || booking.to}`,
        store: booking.storeName || booking.store || "N/A",
        requester: booking.requester || "N/A",
        pickup: formatPickup(booking.date, booking.time),
        vehicle: booking.vehicle || "Not assigned",
        status: backendToUIStatus[booking.status] || "Waiting for Approval",
      }));

      setBookings(formattedBookings);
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

  useEffect(() => {
    fetchBookings();
  }, [fetchBookings]);

  // Clear success message automatically
  useEffect(() => {
    if (!message) return;

    const timer = window.setTimeout(() => {
      setMessage("");
    }, 2500);

    return () => window.clearTimeout(timer);
  }, [message]);

  // Update booking status
  const updateStatus = async (id, newStatus) => {
    try {
      setUpdatingId(id);
      setError("");
      setMessage("");

      const backendStatus = uiToBackendStatus[newStatus];

      if (!backendStatus) {
        throw new Error(`Invalid status: ${newStatus}`);
      }

      console.log("Updating booking:", id);
      console.log("Sending backend status:", backendStatus);

      const response = await updateBooking(id, {
        status: backendStatus,
      });

      console.log("Backend update response:", response);

      if (
        response.success &&
        response.data?.status === backendStatus
      ) {
        await fetchBookings();
        setMessage("Booking status updated successfully.");
      } else {
        throw new Error(
          "Backend did not confirm the status update."
        );
      }
    } catch (err) {
      console.error("Failed to update booking:", err);

      setError(
        err.response?.data?.message ||
        err.message ||
        "Failed to update booking status."
      );

      await fetchBookings();
    } finally {
      setUpdatingId(null);
    }
  };

  // Search and filter
  const filtered = bookings.filter((booking) => {
    const searchText = `
      ${booking.id}
      ${booking.bookingCode}
      ${booking.route}
      ${booking.store}
      ${booking.requester}
      ${booking.vehicle}
    `.toLowerCase();

    const matchesSearch = searchText.includes(search.toLowerCase());

    const matchesFilter =
      filter === "All" || booking.status === filter;

    return matchesSearch && matchesFilter;
  });

  const count = (status) =>
    bookings.filter((booking) => booking.status === status).length;

  return (
    <div className="w-full min-w-0 bg-[#f5f7fa] font-sans text-[#243641]">
      <main className="min-w-0">
        <div className="mx-auto max-w-[1600px] p-8 max-lg:p-6 max-md:p-4">

          <p className="mb-3 text-xs tracking-wider text-gray-400">
            OPERATIONS / BOOKINGS / STATUS
          </p>

          <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold text-[#172d3b] max-md:text-2xl">
                Booking Status
              </h1>

              <p className="mt-2 text-sm text-gray-500">
                View store booking requests and manage their transportation status.
              </p>
            </div>

            <button
              type="button"
              onClick={fetchBookings}
              disabled={loading}
              className="rounded-lg bg-[#315b63] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#24464d] disabled:opacity-50"
            >
              {loading ? "Loading..." : "Refresh Bookings"}
            </button>
          </div>

          {message && (
            <div
              role="status"
              className="mb-5 rounded-lg border border-emerald-100 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-700"
            >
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

          <div className="mb-8 grid grid-cols-5 gap-4 max-xl:grid-cols-3 max-md:grid-cols-2">
            <StatCard
              label="TOTAL BOOKINGS"
              value={bookings.length}
              note="All requests"
            />

            <StatCard
              label="WAITING FOR APPROVAL"
              value={count("Waiting for Approval")}
              note="Needs review"
              noteColor="text-amber-600"
            />

            <StatCard
              label="CONFIRMED"
              value={count("Confirmed")}
              note="Ready to dispatch"
              noteColor="text-emerald-600"
            />

            <StatCard
              label="ON THE WAY"
              value={count("On the Way")}
              note="Active in transit"
              noteColor="text-blue-600"
            />

            <StatCard
              label="UNASSIGNED"
              value={count("Needs Vehicle")}
              note="Vehicles needed"
              noteColor="text-red-500"
            />
          </div>

          <section className="overflow-hidden rounded-xl border border-gray-100 bg-white shadow-sm">

            <div className="flex flex-wrap items-center justify-between gap-5 p-6">
              <div>
                <h2 className="text-lg font-bold text-[#203542]">
                  All Bookings
                </h2>

                <p className="mt-1 text-sm text-gray-400">
                  {filtered.length} booking requests
                </p>
              </div>

              <div className="flex flex-wrap gap-3">
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search booking ID, route or store..."
                  className="w-60 rounded-lg border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-[#315b63] focus:ring-2 focus:ring-teal-100"
                />

                <select
                  value={filter}
                  onChange={(e) => setFilter(e.target.value)}
                  className="rounded-lg border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-[#315b63]"
                >
                  <option value="All">All Statuses</option>
                  <option value="Confirmed">Confirmed</option>
                  <option value="Waiting for Approval">
                    Waiting for Approval
                  </option>
                  <option value="On the Way">On the Way</option>
                  <option value="Needs Vehicle">Needs Vehicle</option>
                  <option value="Completed">Completed</option>
                  <option value="Rejected">Rejected</option>
                </select>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[1200px] text-left">
                <thead className="bg-gray-50 text-xs text-gray-500">
                  <tr>
                    {[
                      "BOOKING / ROUTE",
                      "STORE",
                      "REQUESTED BY",
                      "PICKUP TIME",
                      "VEHICLE",
                      "STATUS",
                      "UPDATE STATUS",
                    ].map((heading) => (
                      <th
                        key={heading}
                        className="px-5 py-5 font-semibold"
                      >
                        {heading}
                      </th>
                    ))}
                  </tr>
                </thead>

                <tbody>
                  {loading ? (
                    <tr>
                      <td
                        colSpan="7"
                        className="p-12 text-center text-sm text-gray-400"
                      >
                        Loading bookings...
                      </td>
                    </tr>
                  ) : (
                    filtered.map((booking) => (
                      <tr
                        key={booking.id}
                        className="border-b border-gray-100 transition hover:bg-gray-50"
                      >
                        <td className="px-5 py-5">
                          <p className="text-sm font-bold text-[#203542]">
                            {booking.bookingCode}
                          </p>

                          <p className="mt-1 text-xs text-gray-400">
                            {booking.route}
                          </p>
                        </td>

                        <td className="px-5 py-5 text-sm text-gray-600">
                          {booking.store}
                        </td>

                        <td className="px-5 py-5 text-sm text-gray-600">
                          {booking.requester}
                        </td>

                        <td className="px-5 py-5 text-sm text-gray-600">
                          {booking.pickup}
                        </td>

                        <td
                          className={`px-5 py-5 text-sm ${
                            booking.vehicle === "Not assigned"
                              ? "font-medium text-orange-600"
                              : "text-gray-600"
                          }`}
                        >
                          {booking.vehicle}
                        </td>

                        <td className="px-5 py-5">
                          <BookingBadge status={booking.status} />
                        </td>

                        <td className="px-5 py-5">
                          <select
                            value={booking.status}
                            disabled={updatingId === booking.id}
                            onChange={(e) =>
                              updateStatus(booking.id, e.target.value)
                            }
                            aria-label={`Update status for ${booking.bookingCode}`}
                            className="max-w-[175px] rounded-md border border-gray-200 bg-white px-3 py-2.5 text-xs outline-none transition focus:border-[#315b63] focus:ring-2 focus:ring-teal-100 disabled:opacity-50"
                          >
                            <option value="Waiting for Approval">
                              Waiting for Approval
                            </option>
                            <option value="Confirmed">Confirmed</option>
                            <option value="On the Way">On the Way</option>
                            <option value="Completed">Completed</option>
                            <option value="Rejected">Rejected</option>
                          </select>
                        </td>
                      </tr>
                    ))
                  )}

                  {!loading && filtered.length === 0 && (
                    <tr>
                      <td
                        colSpan="7"
                        className="p-12 text-center text-sm text-gray-400"
                      >
                        No bookings found. Try changing your search or filter.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-gray-100 px-6 py-5 text-sm text-gray-400">
              <span>
                Showing {filtered.length} of {bookings.length} bookings
              </span>

              {(search || filter !== "All") && (
                <button
                  type="button"
                  onClick={() => {
                    setSearch("");
                    setFilter("All");
                  }}
                  className="font-semibold text-teal-700 hover:text-teal-900"
                >
                  Clear filters
                </button>
              )}
            </div>
          </section>

        </div>
      </main>
    </div>
  );
}
