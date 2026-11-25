
import React from "react";
import { Link } from "react-router-dom";

export function BookingSidebar({ active }) {
  const navItems = [
    { name: "Overview", path: "/", icon: "◉" },
    { name: "Booking Status", path: "/bookings/status", icon: "◉" },
    { name: "Booking History", path: "/bookings/history", icon: "◷" },
  ];

  return (
    <aside className="flex min-h-screen w-64 shrink-0 flex-col bg-[#102f38] px-4 py-6 text-white max-md:w-[70px] max-md:px-2">
      <div className="mb-12 flex items-center gap-3 px-1">
        <div className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-[#f28b35] text-lg font-bold">
          M
        </div>
        <div className="max-md:hidden">
          <h2 className="text-sm font-bold">Smart Fleet and Store</h2>
          <p className="mt-1 text-xs tracking-widest text-gray-400">
            STORE OPERATIONS
          </p>
        </div>
      </div>

      <p className="mb-4 px-2 text-xs tracking-wider text-gray-400 max-md:hidden">
        WORKSPACE
      </p>

      <nav className="flex flex-col gap-2">
        {navItems.map((item) => (
          <Link
            key={item.path}
            to={item.path}
            className={`flex items-center gap-3 rounded-lg px-3 py-3 text-sm transition ${
              active === item.path
                ? "border-l-[3px] border-[#f28b35] bg-[#315b63] text-white"
                : "text-gray-300 hover:bg-[#244b54]"
            }`}
          >
            <span className="text-base">{item.icon}</span>
            <span className="max-md:hidden">{item.name}</span>
          </Link>
        ))}
      </nav>

      <div className="mt-12 border-t border-[#31515a] pt-5 max-md:hidden">
        <p className="mb-4 text-xs text-gray-400">YOUR STORES</p>
        <div className="space-y-4 text-sm">
          <div className="flex justify-between text-emerald-300">
            <span>● Colombo Central</span>
            <span>08</span>
          </div>
          <div className="flex justify-between text-blue-300">
            <span>● Kandy Branch</span>
            <span>05</span>
          </div>
          <div className="flex justify-between text-orange-300">
            <span>● Galle Store</span>
            <span>03</span>
          </div>
        </div>
      </div>

      <div className="mt-auto flex items-center gap-3 rounded-lg bg-[#315b63] p-3">
        <div className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[#f28b35] text-sm font-bold">
          Y
        </div>
        <div className="max-md:hidden">
          <p className="text-xs font-semibold">Yasith Wijesinghe</p>
          <p className="mt-1 text-xs text-gray-300">Store Manager</p>
        </div>
      </div>
    </aside>
  );
}

export function BookingBadge({ status }) {
  const styles = {
    Confirmed: "bg-emerald-50 text-emerald-700",
    Completed: "bg-emerald-50 text-emerald-700",
    "Waiting for Approval": "bg-amber-50 text-amber-700",
    Pending: "bg-amber-50 text-amber-700",
    "On the Way": "bg-blue-50 text-blue-700",
    "Needs Vehicle": "bg-red-50 text-red-600",
    Rejected: "bg-red-50 text-red-600",
    Cancelled: "bg-gray-100 text-gray-600",
  };

  return (
    <span
      className={`inline-flex items-center gap-2 whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-semibold ${
        styles[status] || "bg-gray-100 text-gray-600"
      }`}
    >
      <span className="h-2 w-2 rounded-full bg-current" />
      {status}
    </span>
  );
}

export function BookingTopbar() {
  return (
    <header className="flex h-20 items-center justify-between border-b border-gray-100 bg-white px-8 max-md:px-4">
      <div>
        <p className="text-xs text-gray-400">
          WEDNESDAY, 04 NOVEMBER 2026
        </p>
        <h3 className="mt-1 text-base font-semibold text-[#243641]">
          Transport Operations
        </h3>
      </div>

      <div className="flex items-center gap-5">
        <input
          placeholder="⌕  Search anything..."
          className="w-60 rounded-lg border border-gray-200 px-4 py-2.5 text-sm outline-none focus:border-[#315b63] max-md:hidden"
        />
        <span className="text-2xl text-gray-500">♧</span>
        <div className="grid h-9 w-9 place-items-center rounded-full bg-[#173d45] text-sm font-bold text-white">
          Y
        </div>
      </div>
    </header>
  );
}

export function StatCard({
  label,
  value,
  note,
  noteColor = "text-blue-600",
}) {
  return (
    <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
      <p className="text-xs font-medium tracking-wide text-gray-400">
        {label}
      </p>
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-3xl font-bold text-[#203542]">{value}</h3>
        <span className={`text-xs ${noteColor}`}>{note}</span>
      </div>
    </div>
  );
}
