
import React, { useState } from "react";
import {
  BookingSidebar,
  BookingTopbar,
  BookingBadge,
  StatCard,
} from "./BookingShared";

const historyData = [
  {
    id: "BK-1038",
    route: "Colombo → Kandy",
    store: "Colombo Central",
    requester: "N. Perera",
    date: "02 Nov 2026",
    vehicle: "WP CAB 4821",
    status: "Completed",
  },
  {
    id: "BK-1037",
    route: "Galle → Colombo",
    store: "Galle Store",
    requester: "M. Fernando",
    date: "01 Nov 2026",
    vehicle: "WP CAA 1942",
    status: "Completed",
  },
  {
    id: "BK-1036",
    route: "Kandy → Colombo",
    store: "Kandy Branch",
    requester: "A. Jayasinghe",
    date: "31 Oct 2026",
    vehicle: "WP CAB 1820",
    status: "Rejected",
  },
  {
    id: "BK-1035",
    route: "Colombo → Galle",
    store: "Colombo Central",
    requester: "D. Wijesinghe",
    date: "30 Oct 2026",
    vehicle: "WP CBF 5602",
    status: "Completed",
  },
  {
    id: "BK-1034",
    route: "Galle → Kandy",
    store: "Galle Store",
    requester: "K. De Silva",
    date: "29 Oct 2026",
    vehicle: "WP CAB 4821",
    status: "Completed",
  },
  {
    id: "BK-1033",
    route: "Kandy → Galle",
    store: "Kandy Branch",
    requester: "T. Peris",
    date: "28 Oct 2026",
    vehicle: "WP CAA 1942",
    status: "Cancelled",
  },
  {
    id: "BK-1032",
    route: "Colombo → Kandy",
    store: "Colombo Central",
    requester: "R. Senanayake",
    date: "27 Oct 2026",
    vehicle: "WP CAB 1820",
    status: "Completed",
  },
];

export default function BookingHistory() {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("All");
  const [dateRange, setDateRange] = useState("All");
  const [selectedBooking, setSelectedBooking] = useState(null);

  const filtered = historyData.filter((booking) => {
    const searchText =
      `${booking.id} ${booking.route} ${booking.store} ${booking.requester}`.toLowerCase();

    const matchesSearch = searchText.includes(search.toLowerCase());
    const matchesStatus =
      status === "All" || booking.status === status;

    const matchesDate =
      dateRange === "All" ||
      ["02 Nov 2026", "01 Nov 2026", "31 Oct 2026"].includes(
        booking.date
      );

    return matchesSearch && matchesStatus && matchesDate;
  });

  const completed = historyData.filter(
    (b) => b.status === "Completed"
  ).length;

  const rejected = historyData.filter(
    (b) => b.status === "Rejected"
  ).length;

  const cancelled = historyData.filter(
    (b) => b.status === "Cancelled"
  ).length;

  return (
    <div className="flex min-h-screen bg-[#f5f7fa] font-sans text-[#243641]">
      <BookingSidebar active="/bookings/history" />

      <main className="min-w-0 flex-1">
        <BookingTopbar />

        <div className="mx-auto max-w-[1600px] p-8 max-lg:p-6 max-md:p-4">
          <p className="mb-3 text-xs tracking-wider text-gray-400">
            OPERATIONS / BOOKINGS / HISTORY
          </p>

          <div className="mb-8 flex items-center justify-between gap-4 max-sm:flex-col max-sm:items-start">
            <div>
              <h1 className="text-3xl font-bold text-[#172d3b] max-md:text-2xl">
                Booking History
              </h1>

              <p className="mt-2 text-sm text-gray-500">
                View and track previously completed, rejected and cancelled bookings.
              </p>
            </div>

            <button
              onClick={() => window.print()}
              className="rounded-lg border border-gray-200 bg-white px-5 py-3 text-sm font-semibold text-[#24414b] transition hover:bg-gray-50"
            >
              ↓ Print History
            </button>
          </div>

          <div className="mb-8 grid grid-cols-4 gap-4 max-xl:grid-cols-2">
            <StatCard
              label="TOTAL RECORDS"
              value={historyData.length}
              note="All records"
            />

            <StatCard
              label="COMPLETED BOOKINGS"
              value={completed}
              note="Successfully delivered"
              noteColor="text-emerald-600"
            />

            <StatCard
              label="REJECTED BOOKINGS"
              value={rejected}
              note="Rejected requests"
              noteColor="text-red-500"
            />

            <StatCard
              label="CANCELLED BOOKINGS"
              value={cancelled}
              note="Cancelled requests"
              noteColor="text-amber-600"
            />
          </div>

          <section className="overflow-hidden rounded-xl border border-gray-100 bg-white shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-5 p-6">
              <div>
                <h2 className="text-lg font-bold text-[#203542]">
                  All booking records
                </h2>

                <p className="mt-1 text-sm text-gray-400">
                  Review previous transportation requests and their final status.
                </p>
              </div>

              <div className="flex flex-wrap gap-3">
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="⌕ Search booking ID, route..."
                  className="w-60 rounded-lg border border-gray-200 px-4 py-3 text-sm outline-none focus:border-[#315b63]"
                />

                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                  className="rounded-lg border border-gray-200 bg-white px-4 py-3 text-sm outline-none"
                >
                  <option value="All">All Statuses</option>
                  <option value="Completed">Completed</option>
                  <option value="Rejected">Rejected</option>
                  <option value="Cancelled">Cancelled</option>
                </select>

                <select
                  value={dateRange}
                  onChange={(e) => setDateRange(e.target.value)}
                  className="rounded-lg border border-gray-200 bg-white px-4 py-3 text-sm outline-none"
                >
                  <option value="All">All dates</option>
                  <option value="Recent">Recent records</option>
                </select>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[1000px] text-left">
                <thead className="bg-gray-50 text-xs text-gray-500">
                  <tr>
                    {[
                      "BOOKING ID / ROUTE",
                      "STORE",
                      "REQUESTED BY",
                      "BOOKING DATE",
                      "VEHICLE",
                      "FINAL STATUS",
                      "ACTION",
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
                        {booking.date}
                      </td>

                      <td className="px-5 py-5 text-sm text-gray-600">
                        {booking.vehicle}
                      </td>

                      <td className="px-5 py-5">
                        <BookingBadge status={booking.status} />
                      </td>

                      <td className="px-5 py-5">
                        <button
                          onClick={() => setSelectedBooking(booking)}
                          className="whitespace-nowrap rounded-md border border-gray-200 px-4 py-2.5 text-xs font-medium text-[#315b63] transition hover:bg-[#edf5f5]"
                        >
                          View details
                        </button>
                      </td>
                    </tr>
                  ))}

                  {filtered.length === 0 && (
                    <tr>
                      <td
                        colSpan="7"
                        className="p-12 text-center text-sm text-gray-400"
                      >
                        No booking history found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            <div className="border-t border-gray-100 px-6 py-5 text-sm text-gray-400">
              Showing {filtered.length} of {historyData.length} records
            </div>
          </section>
        </div>
      </main>

      {selectedBooking && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
          onClick={() => setSelectedBooking(null)}
        >
          <div
            className="w-full max-w-lg rounded-xl bg-white p-7 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-6 flex items-center justify-between">
              <h2 className="text-xl font-bold text-[#203542]">
                Booking Details
              </h2>

              <button
                onClick={() => setSelectedBooking(null)}
                className="text-2xl text-gray-400 hover:text-gray-700"
              >
                ×
              </button>
            </div>

            <p className="mb-5 text-base font-bold text-[#315b63]">
              {selectedBooking.id}
            </p>

            <div className="space-y-5 text-sm">
              <div className="flex justify-between gap-4">
                <span className="text-gray-500">Route</span>
                <strong>{selectedBooking.route}</strong>
              </div>

              <div className="flex justify-between gap-4">
                <span className="text-gray-500">Store</span>
                <strong>{selectedBooking.store}</strong>
              </div>

              <div className="flex justify-between gap-4">
                <span className="text-gray-500">Requested by</span>
                <strong>{selectedBooking.requester}</strong>
              </div>

              <div className="flex justify-between gap-4">
                <span className="text-gray-500">Date</span>
                <strong>{selectedBooking.date}</strong>
              </div>

              <div className="flex justify-between gap-4">
                <span className="text-gray-500">Vehicle</span>
                <strong>{selectedBooking.vehicle}</strong>
              </div>

              <div className="flex items-center justify-between gap-4">
                <span className="text-gray-500">Final status</span>
                <BookingBadge status={selectedBooking.status} />
              </div>
            </div>

            <button
              onClick={() => setSelectedBooking(null)}
              className="mt-8 w-full rounded-lg bg-[#123d46] py-3.5 text-sm font-semibold text-white transition hover:bg-[#20545e]"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
