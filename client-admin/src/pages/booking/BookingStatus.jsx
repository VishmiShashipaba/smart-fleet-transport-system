
import React, { useState, useEffect } from "react";
import { BookingBadge, StatCard } from "./BookingShared";

const initialBookings = [
  {
    id: "BK-1048",
    route: "Colombo → Kandy",
    store: "Colombo Central",
    requester: "N. Perera",
    pickup: "Today, 08:30",
    vehicle: "WP CAB 4821",
    status: "Confirmed",
  },
  {
    id: "BK-1047",
    route: "Galle → Colombo",
    store: "Galle Store",
    requester: "M. Fernando",
    pickup: "Today, 09:15",
    vehicle: "Not assigned",
    status: "Waiting for Approval",
  },
  {
    id: "BK-1046",
    route: "Kandy → Colombo",
    store: "Kandy Branch",
    requester: "A. Jayasinghe",
    pickup: "Today, 10:00",
    vehicle: "WP CAA 1942",
    status: "On the Way",
  },
  {
    id: "BK-1045",
    route: "Colombo → Galle",
    store: "Colombo Central",
    requester: "D. Wijesinghe",
    pickup: "Today, 11:30",
    vehicle: "Not assigned",
    status: "Needs Vehicle",
  },
  {
    id: "BK-1044",
    route: "Galle → Kandy",
    store: "Galle Store",
    requester: "K. De Silva",
    pickup: "Today, 13:00",
    vehicle: "WP CBF 5602",
    status: "Confirmed",
  },
  {
    id: "BK-1043",
    route: "Kandy → Galle",
    store: "Kandy Branch",
    requester: "T. Peris",
    pickup: "Today, 14:15",
    vehicle: "WP CAB 1820",
    status: "Confirmed",
  },
  {
    id: "BK-1042",
    route: "Colombo → Kandy",
    store: "Colombo Central",
    requester: "R. Senanayake",
    pickup: "Today, 15:00",
    vehicle: "Not assigned",
    status: "Waiting for Approval",
  },
];

export default function BookingStatus() {
  const [bookings, setBookings] = useState(initialBookings);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (!message) return;

    const timer = window.setTimeout(() => {
      setMessage("");
    }, 2500);

    return () => window.clearTimeout(timer);
  }, [message]);

  const updateStatus = (id, newStatus) => {
    setBookings((previousBookings) =>
      previousBookings.map((booking) =>
        booking.id === id
          ? { ...booking, status: newStatus }
          : booking
      )
    );

    setMessage(`${id} status updated successfully.`);
  };

  const filtered = bookings.filter((booking) => {
    const searchText = `
      ${booking.id}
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
            OPERATIONS / BOOKINGS / HISTORY
          </p>

          <div className="mb-8">
            <h1 className="text-3xl font-bold text-[#172d3b] max-md:text-2xl">
              Booking History
            </h1>

            <p className="mt-2 text-sm text-gray-500">
              View store booking requests and manage their transportation status.
            </p>
          </div>

          {message && (
            <div
              role="status"
              className="mb-5 rounded-lg border border-emerald-100 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-700"
            >
              ✓ {message}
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
                  <option value="Waiting for Approval">Waiting for Approval</option>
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
                      <th key={heading} className="px-5 py-5 font-semibold">
                        {heading}
                      </th>
                    ))}
                  </tr>
                </thead>

                <tbody>
                  {filtered.map((booking) => (
                    <tr
                      key={booking.id}
                      className="border-b border-gray-100 transition hover:bg-gray-50"
                    >
                      <td className="px-5 py-5">
                        <p className="text-sm font-bold text-[#203542]">
                          {booking.id}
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
                          onChange={(e) =>
                            updateStatus(booking.id, e.target.value)
                          }
                          aria-label={`Update status for ${booking.id}`}
                          className="max-w-[175px] rounded-md border border-gray-200 bg-white px-3 py-2.5 text-xs outline-none transition focus:border-[#315b63] focus:ring-2 focus:ring-teal-100"
                        >
                          <option value="Waiting for Approval">
                            Waiting for Approval
                          </option>
                          <option value="Confirmed">Confirmed</option>
                          <option value="On the Way">On the Way</option>
                          <option value="Needs Vehicle">Needs Vehicle</option>
                          <option value="Completed">Completed</option>
                          <option value="Rejected">Rejected</option>
                        </select>
                      </td>
                    </tr>
                  ))}

                  {filtered.length === 0 && (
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

          <section className="mt-7 rounded-xl border border-gray-100 bg-white p-6 shadow-sm">
            <div className="mb-4 flex items-center gap-2 text-xs font-bold text-blue-600">
              <span className="h-2 w-2 animate-pulse rounded-full bg-blue-600" />
              LIVE TRIP UPDATE
            </div>

            <h3 className="text-lg font-bold text-[#203542]">
              Current Trip Location
            </h3>

            <p className="mt-3 text-sm text-gray-500">
              Vehicle <b className="text-gray-700">WP CAA 1942</b> is on the way to Colombo.
              Expected arrival: <b className="text-emerald-600">02:15 PM</b>.
            </p>

            <div className="mt-9 flex items-center">
              <span className="h-3 w-3 rounded-full bg-blue-600" />
              <span className="h-1 flex-1 bg-blue-500" />
              <span className="h-4 w-4 rounded-full border-[3px] border-blue-600 bg-white" />
              <span className="h-1 flex-1 bg-gray-200" />
              <span className="h-3 w-3 rounded-full bg-gray-300" />
            </div>

            <div className="mt-3 flex justify-between text-xs text-gray-400">
              <span>Kandy (Origin)</span>
              <span>Near Warakapola</span>
              <span>Colombo Central</span>
            </div>
          </section>

        </div>
      </main>
    </div>
  );
}
