import React, { useState } from "react";
import CapacityStatus from "./CapacityStatus";

export default function VehicleCapacityList({
  vehicles = [],
  onViewVehicle,
}) {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");

  const getStatus = (vehicle) => {
    const percentage =
      vehicle.total > 0
        ? (vehicle.used / vehicle.total) * 100
        : 0;

    if (percentage >= 100) return "Full";
    if (percentage >= 80) return "Limited";

    return "Available";
  };

  const filteredVehicles = vehicles.filter((vehicle) => {
    const searchValue = search.toLowerCase();

    const matchesSearch = [
      vehicle.id,
      vehicle.registration,
      vehicle.type,
      vehicle.store,
    ]
      .join(" ")
      .toLowerCase()
      .includes(searchValue);

    const matchesFilter =
      filter === "All" || getStatus(vehicle) === filter;

    return matchesSearch && matchesFilter;
  });

  return (
    <div className="w-full">

      {/* Search and Filter */}

      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">

        <div className="relative w-full sm:max-w-sm">
          <svg
            className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6b7280]"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <circle
              cx="11"
              cy="11"
              r="7"
              strokeWidth="2"
            />
            <path
              d="m16 16 4 4"
              strokeWidth="2"
            />
          </svg>

          <input
            type="text"
            placeholder="Search vehicle..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="h-11 w-full rounded-lg border border-[#d1d5db] bg-white pl-10 pr-4 text-sm text-[#0f1f3d] outline-none transition focus:border-[#f97316] focus:ring-2 focus:ring-orange-100"
          />
        </div>

        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="h-11 rounded-lg border border-[#d1d5db] bg-white px-4 text-sm text-[#0f1f3d] outline-none focus:border-[#f97316]"
        >
          <option value="All">All Status</option>
          <option value="Available">Available</option>
          <option value="Limited">Limited</option>
          <option value="Full">Full</option>
        </select>

      </div>

      {/* Vehicle Table */}

      <div className="w-full overflow-x-auto rounded-lg border border-[#d1d5db]">

        <table className="w-full min-w-[950px] text-left">

          <thead>
            <tr className="bg-[#f4f6fa] text-xs font-bold uppercase tracking-wide text-[#6b7280]">

              <th className="px-5 py-4">Vehicle ID</th>

              <th className="px-5 py-4">Registration</th>

              <th className="px-5 py-4">Vehicle Type</th>

              <th className="px-5 py-4">Total Capacity</th>

              <th className="px-5 py-4">Used Capacity</th>

              <th className="px-5 py-4">Available</th>

              <th className="px-5 py-4">Status</th>

              <th className="px-5 py-4">Action</th>

            </tr>
          </thead>

          <tbody>
            {filteredVehicles.map((vehicle) => {
              const available = Math.max(
                0,
                vehicle.total - vehicle.used
              );

              return (
                <tr
                  key={vehicle.id}
                  className="border-t border-[#d1d5db] transition hover:bg-[#f4f6fa]"
                >

                  <td className="px-5 py-4 text-sm font-semibold text-[#0f1f3d]">
                    {vehicle.id}
                  </td>

                  <td className="px-5 py-4 text-sm text-[#6b7280]">
                    {vehicle.registration}
                  </td>

                  <td className="px-5 py-4 text-sm text-[#6b7280]">
                    {vehicle.type}
                  </td>

                  <td className="px-5 py-4 text-sm font-medium text-[#0f1f3d]">
                    {vehicle.total.toLocaleString()} kg
                  </td>

                  <td className="px-5 py-4 text-sm font-medium text-[#0f1f3d]">
                    {vehicle.used.toLocaleString()} kg
                  </td>

                  <td className="px-5 py-4 text-sm font-semibold text-[#0f1f3d]">
                    {available.toLocaleString()} kg
                  </td>

                  <td className="px-5 py-4">
                    <CapacityStatus
                      used={vehicle.used}
                      total={vehicle.total}
                    />
                  </td>

                  <td className="px-5 py-4">
                    <button
                      onClick={() => onViewVehicle(vehicle)}
                      className="whitespace-nowrap rounded-md bg-[#0f1f3d] px-3 py-2 text-xs font-semibold text-white transition hover:bg-[#f97316]"
                    >
                      View Details
                    </button>
                  </td>

                </tr>
              );
            })}

            {filteredVehicles.length === 0 && (
              <tr>
                <td
                  colSpan="8"
                  className="px-5 py-12 text-center text-sm text-[#6b7280]"
                >
                  No vehicles found.
                </td>
              </tr>
            )}
          </tbody>

        </table>
      </div>

      <p className="mt-4 text-xs text-[#6b7280]">
        Showing {filteredVehicles.length} of {vehicles.length} vehicles
      </p>

    </div>
  );
}