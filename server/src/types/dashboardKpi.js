export const KPI_DEFINITIONS = Object.freeze([
  {
    id: "totalVehicles",
    label: "Total vehicles",
    category: "vehicles",
    description: "Vehicles currently registered in the fleet",
    valuePath: ["vehicles", "total"],
  },
  {
    id: "todaysTrips",
    label: "Today's trips",
    category: "trips",
    description: "Trips scheduled for today",
    valuePath: ["trips", "today"],
  },
  {
    id: "pendingBookings",
    label: "Pending bookings",
    category: "bookings",
    description: "Bookings awaiting approval",
    valuePath: ["bookings", "pending"],
  },
  {
    id: "delayedTrips",
    label: "Delayed trips",
    category: "trips",
    description: "Trips marked as delayed",
    valuePath: ["trips", "delayed"],
  },
  {
    id: "completedTrips",
    label: "Completed trips",
    category: "trips",
    description: "Trips marked as completed",
    valuePath: ["trips", "completed"],
  },
]);

export function createDashboardKpis(data) {
  return KPI_DEFINITIONS.map(({ valuePath, ...definition }) => ({
    ...definition,
    value: valuePath.reduce((value, key) => value[key], data),
  }));
}

export function createDashboardData({ bookings, vehicles, trips }) {
  const data = { bookings, vehicles, trips };
  for (const [group, metrics] of Object.entries(data)) {
    for (const [name, value] of Object.entries(metrics)) {
      if (!Number.isInteger(value) || value < 0) {
        throw new TypeError(`${group}.${name} must be a non-negative integer.`);
      }
    }
  }
  return { ...data, kpis: createDashboardKpis(data) };
}
