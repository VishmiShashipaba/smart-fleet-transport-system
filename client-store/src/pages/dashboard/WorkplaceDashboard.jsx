
import { useState } from "react";
import Navbar from "../../components/Navbar";
import Footer from "../../components/Footer";
import KPICard from "../../components/KPICard";
import Sidebar from "../../components/Sidebar";

import CreateBooking from "../booking/CreateBooking";
import Reports from "../reports/Reports";
import LiveTracking from "../live-tracking/LiveTracking";

const initialBookings = [
  {
    id: "BK-1052",
    requester: "Store Manager",
    store: "Colombo Main Store",
    route: "Colombo → Kandy",
    pickupLocation: "Colombo",
    destination: "Kandy",
    date: "2026-11-17",
    time: "08:30",
    vehicle: "Van - WP CAB 4521",
    status: "In Transit",
  },
  {
    id: "BK-1051",
    requester: "Store Manager",
    store: "Gampaha Branch",
    route: "Colombo → Gampaha",
    pickupLocation: "Colombo",
    destination: "Gampaha",
    date: "2026-11-16",
    time: "09:00",
    vehicle: "Truck - WP LOR 7832",
    status: "Approved",
  },
  {
    id: "BK-1049",
    requester: "Store Manager",
    store: "Kurunegala Branch",
    route: "Colombo → Kurunegala",
    pickupLocation: "Colombo",
    destination: "Kurunegala",
    date: "2026-11-15",
    time: "10:00",
    vehicle: "Not Assigned",
    status: "Pending",
  },
];

export default function WorkplaceDashboard() {
  const [activeTab, setActiveTab] = useState("Overview");
  const [bookings, setBookings] = useState(initialBookings);
  const [editingBooking, setEditingBooking] = useState(null);

  // CREATE BOOKING
  const handleCreateBooking = (data) => {
    const newBooking = {
      ...data,
      id: `BK-${Date.now().toString().slice(-4)}`,
      route: `${data.pickupLocation} → ${data.destination}`,
      vehicle: data.vehicle || "Not Assigned",
      status: "Pending",
    };

    setBookings((previous) => [newBooking, ...previous]);
    setActiveTab("Bookings");
  };

  // OPEN EDIT FORM
  const handleEditBooking = (booking) => {
    setEditingBooking({
      ...booking,
      vehicle:
        booking.vehicle === "Not Assigned"
          ? ""
          : booking.vehicle,
    });

    setActiveTab("Edit Booking");
  };

  // UPDATE EXISTING BOOKING
  const handleUpdateBooking = (data) => {
    setBookings((previous) =>
      previous.map((booking) =>
        booking.id === editingBooking.id
          ? {
              ...booking,
              ...data,
              route: `${data.pickupLocation} → ${data.destination}`,
              vehicle: data.vehicle || "Not Assigned",
            }
          : booking
      )
    );

    setEditingBooking(null);
    setActiveTab("Bookings");
  };

  // STATUS STYLE
  const getStatusStyle = (status) => {
    if (status === "In Transit") {
      return "bg-blue-50 text-blue-700";
    }

    if (status === "Approved") {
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
              setActiveTab("Create Booking");
            }}
            className="rounded-lg bg-[#0e7490] px-4 py-2.5 text-sm font-bold text-white transition hover:bg-[#083344]"
          >
            + New Booking
          </button>
        )}
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[850px] text-left text-sm">
          <thead className="bg-slate-50 text-xs uppercase text-slate-500">
            <tr>
              <th className="px-6 py-4">Booking ID</th>
              <th className="px-6 py-4">Route</th>
              <th className="px-6 py-4">Date</th>
              <th className="px-6 py-4">Vehicle</th>
              <th className="px-6 py-4">Status</th>
              <th className="px-6 py-4">Actions</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100">
            {bookings.map((booking) => (
              <tr
                key={booking.id}
                className="transition hover:bg-slate-50"
              >
                <td className="px-6 py-4 font-bold text-[#083344]">
                  {booking.id}
                </td>

                <td className="px-6 py-4 text-slate-600">
                  {booking.route}
                </td>

                <td className="px-6 py-4 text-slate-600">
                  {booking.date}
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
                    className="rounded-lg border border-[#0e7490] px-3 py-1.5 text-xs font-bold text-[#0e7490] transition hover:bg-[#0e7490] hover:text-white"
                  >
                    Edit
                  </button>
                </td>
              </tr>
            ))}

            {bookings.length === 0 && (
              <tr>
                <td
                  colSpan="6"
                  className="px-6 py-10 text-center text-slate-500"
                >
                  No bookings available.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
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
              setActiveTab(tab);
            }}
          />
        </div>

        {/* MAIN CONTENT */}
        <main className="min-w-0 flex-1 bg-white p-5 md:p-8">

          {/* CREATE BOOKING */}
          {activeTab === "Create Booking" && (
            <CreateBooking
              onCancel={() => setActiveTab("Bookings")}
              onCreate={handleCreateBooking}
            />
          )}

          {/* EDIT BOOKING */}
          {activeTab === "Edit Booking" && editingBooking && (
            <CreateBooking
              key={editingBooking.id}
              initialData={{
                requester: editingBooking.requester || "",
                store: editingBooking.store || "",
                pickupLocation: editingBooking.pickupLocation || "",
                destination: editingBooking.destination || "",
                date: editingBooking.date || "",
                time: editingBooking.time || "",
                vehicle:
                  editingBooking.vehicle === "Not Assigned"
                    ? ""
                    : editingBooking.vehicle || "",
              }}
              isEditing={true}
              onCancel={() => {
                setEditingBooking(null);
                setActiveTab("Bookings");
              }}
              onCreate={handleUpdateBooking}
            />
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
                        value={bookings.length + 21}
                        note="All store bookings"
                        tone="teal"
                        icon="▤"
                      />

                      <KPICard
                        label="Pending Requests"
                        value={String(
                          bookings.filter((b) => b.status === "Pending").length
                        ).padStart(2, "0")}
                        note="Waiting for approval"
                        tone="amber"
                        icon="◷"
                      />

                      <KPICard
                        label="Approved"
                        value="14"
                        note="Ready for transport"
                        tone="blue"
                        icon="✓"
                      />

                      <KPICard
                        label="Active Trips"
                        value="03"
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
                {activeTab === "Trip Planning" && (
                  <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                    <h2 className="text-lg font-bold text-[#083344]">
                      Trip Planning
                    </h2>

                    <p className="mt-2 text-sm text-slate-500">
                      View and manage trip details related to your store bookings.
                    </p>

                    <div className="mt-5 rounded-xl border border-slate-100 bg-slate-50 p-6">
                      <p className="font-semibold text-[#0e7490]">
                        Your trip plans will appear here.
                      </p>
                    </div>
                  </section>
                )}

                {/* MY ASSIGNED VEHICLES */}
                {activeTab === "My Assigned Vehicles" && (
                  <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                    <h2 className="text-lg font-bold text-[#083344]">
                      My Assigned Vehicles
                    </h2>

                    <p className="mt-2 text-sm text-slate-500">
                      View vehicles assigned to your store transport requests.
                    </p>

                    <div className="mt-5 rounded-xl border border-slate-100 bg-slate-50 p-6">
                      <p className="font-semibold text-[#0e7490]">
                        Assigned vehicle details will appear here.
                      </p>
                    </div>
                  </section>
                )}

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
