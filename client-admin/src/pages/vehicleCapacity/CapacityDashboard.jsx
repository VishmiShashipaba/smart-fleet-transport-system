import React, { useState } from "react";
import VehicleCapacityList from "./VehicleCapacityList";
import VehicleCapacityDetails from "./VehicleCapacityDetails";

const initialVehicles = [
  {
    id: "VH-102",
    registration: "WP CAB 4821",
    type: "Medium Truck",
    total: 1200,
    used: 720,
    store: "Colombo Central",
  },
  {
    id: "VH-108",
    registration: "WP CBA 2914",
    type: "Light Truck",
    total: 800,
    used: 760,
    store: "Kandy Branch",
  },
  {
    id: "VH-115",
    registration: "WP PDA 6720",
    type: "Large Truck",
    total: 2000,
    used: 2000,
    store: "Galle Store",
  },
  {
    id: "VH-121",
    registration: "WP CAA 1138",
    type: "Medium Truck",
    total: 1200,
    used: 350,
    store: "Colombo Central",
  },
  {
    id: "VH-130",
    registration: "WP BAA 5532",
    type: "Large Truck",
    total: 2500,
    used: 1450,
    store: "Negombo Store",
  },
];

export default function CapacityDashboard() {
  const [vehicles] = useState(initialVehicles);
  const [selectedVehicle, setSelectedVehicle] = useState(null);

  const totalCapacity = vehicles.reduce(
    (sum, vehicle) => sum + vehicle.total,
    0
  );

  const usedCapacity = vehicles.reduce(
    (sum, vehicle) => sum + vehicle.used,
    0
  );

  const availableCapacity = Math.max(
    0,
    totalCapacity - usedCapacity
  );

  const fullVehicles = vehicles.filter(
    (vehicle) => vehicle.used >= vehicle.total
  ).length;

  const usedPercentage =
    totalCapacity > 0
      ? Math.round((usedCapacity / totalCapacity) * 100)
      : 0;

  const summaryCards = [
    {
      title: "Total Capacity",
      value: totalCapacity.toLocaleString(),
      unit: "kg",
      description: `${vehicles.length} registered vehicles`,
      icon: "▤",
      iconStyle: "bg-[#0f1f3d] text-white",
      valueStyle: "text-[#0f1f3d]",
    },
    {
      title: "Used Capacity",
      value: usedCapacity.toLocaleString(),
      unit: "kg",
      description: `${usedPercentage}% of total capacity`,
      icon: "↗",
      iconStyle: "bg-orange-50 text-[#f97316]",
      valueStyle: "text-[#f97316]",
    },
    {
      title: "Available Capacity",
      value: availableCapacity.toLocaleString(),
      unit: "kg",
      description: "Available for new bookings",
      icon: "✓",
      iconStyle: "bg-green-50 text-green-600",
      valueStyle: "text-green-700",
    },
    {
      title: "Full Vehicles",
      value: fullVehicles.toString().padStart(2, "0"),
      unit: "Vehicles",
      description: "Vehicles at maximum capacity",
      icon: "!",
      iconStyle: "bg-red-50 text-red-600",
      valueStyle: "text-red-600",
    },
  ];

  // Show vehicle details when selected
  if (selectedVehicle) {
    return (
      <VehicleCapacityDetails
        vehicle={selectedVehicle}
        onBack={() => setSelectedVehicle(null)}
      />
    );
  }

  return (
    <main className="min-h-screen bg-[#f4f6fa] p-4 sm:p-6 lg:p-8">

      {/* Breadcrumb */}

      <div className="mb-6 text-xs font-semibold tracking-wide text-[#6b7280]">
        VEHICLES /
        <span className="ml-1 text-[#f97316]">
          CAPACITY MANAGEMENT
        </span>
      </div>

      {/* Page Header */}

      <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">

        <div>
          <h1 className="text-2xl font-bold text-[#0f1f3d] sm:text-3xl">
            Vehicle Capacity Management
          </h1>

          <p className="mt-2 text-sm text-[#6b7280]">
            Monitor vehicle capacity and available space across your fleet.
          </p>
        </div>

        <button
          onClick={() => window.print()}
          className="flex items-center justify-center gap-2 rounded-lg bg-[#0f1f3d] px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#f97316]"
        >
          <span>↓</span>
          Export / Print
        </button>

      </div>

      {/* Summary Cards */}

      <div className="mb-8 grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">

        {summaryCards.map((card) => (
          <div
            key={card.title}
            className="rounded-xl border border-[#d1d5db] bg-white p-5 shadow-sm transition duration-200 hover:-translate-y-1 hover:shadow-md"
          >

            <div className="flex items-center justify-between">

              <p className="text-xs font-bold uppercase tracking-wide text-[#6b7280]">
                {card.title}
              </p>

              <div
                className={`flex h-10 w-10 items-center justify-center rounded-lg text-lg font-bold ${card.iconStyle}`}
              >
                {card.icon}
              </div>

            </div>

            <div className="mt-5 flex items-baseline gap-2">

              <h2
                className={`text-2xl font-bold ${card.valueStyle}`}
              >
                {card.value}
              </h2>

              <span className="text-xs font-medium text-[#6b7280]">
                {card.unit}
              </span>

            </div>

            <p className="mt-2 text-xs text-[#6b7280]">
              {card.description}
            </p>

          </div>
        ))}

      </div>

      {/* Overall Capacity Utilization */}

      <div className="mb-8 rounded-xl border border-[#d1d5db] bg-white p-5 shadow-sm sm:p-6">

        <div className="flex flex-wrap items-center justify-between gap-3">

          <div>
            <h2 className="text-base font-bold text-[#0f1f3d]">
              Overall Fleet Capacity
            </h2>

            <p className="mt-1 text-xs text-[#6b7280]">
              Total capacity utilization across all registered vehicles.
            </p>
          </div>

          <span className="text-xl font-bold text-[#f97316]">
            {usedPercentage}%
          </span>

        </div>

        <div className="mt-5 h-3 w-full overflow-hidden rounded-full bg-[#f4f6fa]">
          <div
            className="h-full rounded-full bg-[#f97316] transition-all duration-500"
            style={{ width: `${Math.min(usedPercentage, 100)}%` }}
          />
        </div>

        <div className="mt-4 flex flex-wrap justify-between gap-3 text-xs text-[#6b7280]">

          <span>
            Used: {usedCapacity.toLocaleString()} kg
          </span>

          <span>
            Available: {availableCapacity.toLocaleString()} kg
          </span>

          <span>
            Total: {totalCapacity.toLocaleString()} kg
          </span>

        </div>

      </div>

      {/* Vehicle Capacity Overview */}

      <section className="rounded-xl border border-[#d1d5db] bg-white p-4 shadow-sm sm:p-6">

        <div className="mb-6 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">

          <div>
            <h2 className="text-lg font-bold text-[#0f1f3d]">
              Vehicle Capacity Overview
            </h2>

            <p className="mt-1 text-sm text-[#6b7280]">
              View total, used and available capacity for each vehicle.
            </p>
          </div>

          <span className="w-fit rounded-full bg-[#0f1f3d] px-4 py-2 text-xs font-semibold text-white">
            {vehicles.length} Vehicles
          </span>

        </div>

        <VehicleCapacityList
          vehicles={vehicles}
          onViewVehicle={setSelectedVehicle}
        />

      </section>

    </main>
  );
}