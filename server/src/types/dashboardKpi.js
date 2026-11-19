const KPI_FIELDS = Object.freeze([
  "totalVehicles",
  "activeVehicles",
  "pendingBookings",
  "todaysTrips",
  "delayedTrips",
  "completedTrips",
]);

const DEFAULT_DASHBOARD_KPI = Object.freeze({
  totalVehicles: 0,
  activeVehicles: 0,
  pendingBookings: 0,
  todaysTrips: 0,
  delayedTrips: 0,
  completedTrips: 0,
});

function assertKpiValues(values) {
  if (values === null || typeof values !== "object" || Array.isArray(values)) {
    throw new TypeError("Dashboard KPI values must be an object.");
  }

  for (const field of KPI_FIELDS) {
    if (values[field] === undefined) {
      continue;
    }

    if (!Number.isInteger(values[field]) || values[field] < 0) {
      throw new TypeError(`${field} must be a non-negative integer.`);
    }
  }
}

function createDashboardKpi(values = {}) {
  assertKpiValues(values);

  return KPI_FIELDS.reduce(
    (kpis, field) => ({
      ...kpis,
      [field]:
        values[field] === undefined
          ? DEFAULT_DASHBOARD_KPI[field]
          : values[field],
    }),
    {}
  );
}

function isDashboardKpi(value) {
  try {
    if (value === null || typeof value !== "object" || Array.isArray(value)) {
      return false;
    }

    assertKpiValues(value);

    return KPI_FIELDS.every((field) =>
      Object.prototype.hasOwnProperty.call(value, field)
    );
  } catch {
    return false;
  }
}

module.exports = {
  KPI_FIELDS,
  DEFAULT_DASHBOARD_KPI,
  createDashboardKpi,
  isDashboardKpi,
};
