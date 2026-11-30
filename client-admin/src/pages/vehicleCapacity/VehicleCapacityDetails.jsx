import React from "react";
import CapacityStatus from "./CapacityStatus";

export default function VehicleCapacityDetails({
  vehicle,
  onBack,
}) {
  if (!vehicle) return null;

  const available = Math.max(
    0,
    vehicle.total - vehicle.used
  );

  const percentage =
    vehicle.total > 0
      ? Math.min(
          100,
          Math.round((vehicle.used / vehicle.total) * 100)
        )
      : 0;

  const utilizationColor =
    percentage >= 100
      ? "bg-red-500"
      : percentage >= 80
      ? "bg-[#f97316]"
      : "bg-green-500";

  const information = [
    ["Vehicle ID", vehicle.id],
    ["Registration Number", vehicle.registration],
    ["Vehicle Type", vehicle.type],
    ["Assigned Store", vehicle.store],
    ["Total Capacity", `${vehicle.total.toLocaleString()} kg`],
    ["Used Capacity", `${vehicle.used.toLocaleString()} kg`],
    ["Available Capacity", `${available.toLocaleString()} kg`],
  ];

  return (
    <div className="min-h-screen bg-[#f4f6fa] p-4 sm:p-6 lg:p-8">

      {/* Breadcrumb */}

      <div className="mb-6 text-xs font-semibold text-[#6b7280]">
        VEHICLES / CAPACITY MANAGEMENT /
        <span className="ml-1 text-[#f97316]">
          VEHICLE DETAILS
        </span>
      </div>

      {/* Header */}

      <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">

        <div>
          <button
            onClick={onBack}
            className="mb-3 text-sm font-semibold text-[#f97316] transition hover:text-[#0f1f3d]"
          >
            ← Back to Vehicles
          </button>

          <h1 className="text-2xl font-bold text-[#0f1f3d]">
            Vehicle Capacity Details
          </h1>

          <p className="mt-2 text-sm text-[#6b7280]">
            View detailed capacity information for the selected vehicle.
          </p>
        </div>

        <CapacityStatus
          used={vehicle.used}
          total={vehicle.total}
        />

      </div>

      {/* Vehicle Information Header */}

      <div className="mb-6 flex items-center gap-4 rounded-xl border border-[#d1d5db] bg-white p-5 shadow-sm">

        <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-[#0f1f3d] text-2xl text-white">
          🚚
        </div>

        <div>
          <h2 className="text-lg font-bold text-[#0f1f3d]">
            {vehicle.registration}
          </h2>

          <p className="mt-1 text-sm text-[#6b7280]">
            {vehicle.id} · {vehicle.type}
          </p>

          <p className="mt-1 text-xs text-[#6b7280]">
            {vehicle.store}
          </p>
        </div>

      </div>

      {/* Capacity Summary */}

      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">

        <div className="rounded-xl border border-[#d1d5db] bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-[#6b7280]">
              Total Capacity
            </p>

            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#0f1f3d] text-white">
              ▤
            </span>
          </div>

          <h2 className="mt-4 text-2xl font-bold text-[#0f1f3d]">
            {vehicle.total.toLocaleString()} kg
          </h2>

          <p className="mt-2 text-xs text-[#6b7280]">
            Maximum vehicle load capacity
          </p>
        </div>

        <div className="rounded-xl border border-[#d1d5db] bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-[#6b7280]">
              Used Capacity
            </p>

            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-orange-50 text-[#f97316]">
              ↗
            </span>
          </div>

          <h2 className="mt-4 text-2xl font-bold text-[#f97316]">
            {vehicle.used.toLocaleString()} kg
          </h2>

          <p className="mt-2 text-xs text-[#6b7280]">
            Currently allocated load
          </p>
        </div>

        <div className="rounded-xl border border-[#d1d5db] bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-[#6b7280]">
              Available Capacity
            </p>

            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-green-50 text-green-600">
              ✓
            </span>
          </div>

          <h2 className="mt-4 text-2xl font-bold text-green-700">
            {available.toLocaleString()} kg
          </h2>

          <p className="mt-2 text-xs text-[#6b7280]">
            Remaining capacity for bookings
          </p>
        </div>

      </div>

      {/* Capacity Utilization */}

      <div className="mb-6 rounded-xl border border-[#d1d5db] bg-white p-5 shadow-sm sm:p-6">

        <div className="flex flex-wrap items-center justify-between gap-3">

          <div>
            <h2 className="text-lg font-bold text-[#0f1f3d]">
              Capacity Utilization
            </h2>

            <p className="mt-1 text-sm text-[#6b7280]">
              Current vehicle load compared with maximum capacity.
            </p>
          </div>

          <span className="text-2xl font-bold text-[#f97316]">
            {percentage}%
          </span>

        </div>

        <div className="mt-6 h-4 w-full overflow-hidden rounded-full bg-[#f4f6fa]">
          <div
            className={`h-full rounded-full transition-all duration-500 ${utilizationColor}`}
            style={{ width: `${percentage}%` }}
          />
        </div>

        <div className="mt-4 flex flex-wrap gap-6 text-xs text-[#6b7280]">

          <span>
            <span className="mr-2 inline-block h-2.5 w-2.5 rounded-full bg-[#f97316]" />
            Used: {vehicle.used.toLocaleString()} kg
          </span>

          <span>
            <span className="mr-2 inline-block h-2.5 w-2.5 rounded-full bg-[#d1d5db]" />
            Available: {available.toLocaleString()} kg
          </span>

        </div>

      </div>

      {/* Vehicle Information */}

      <div className="rounded-xl border border-[#d1d5db] bg-white p-5 shadow-sm sm:p-6">

        <h2 className="text-lg font-bold text-[#0f1f3d]">
          Vehicle Information
        </h2>

        <p className="mt-1 text-sm text-[#6b7280]">
          Basic information about this vehicle.
        </p>

        <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">

          {information.map(([label, value]) => (
            <div key={label}>
              <p className="text-xs font-medium text-[#6b7280]">
                {label}
              </p>

              <p className="mt-2 text-sm font-semibold text-[#0f1f3d]">
                {value}
              </p>
            </div>
          ))}

        </div>

      </div>

    </div>
  );
}