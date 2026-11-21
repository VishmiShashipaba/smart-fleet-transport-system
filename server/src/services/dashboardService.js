const { createDashboardKpi } = require("../types/dashboardKpi");

const DEFAULT_STATUS_VALUES = Object.freeze({
  activeVehicles: Object.freeze(["active"]),
  pendingBookings: Object.freeze(["pending"]),
  delayedTrips: Object.freeze(["delayed"]),
  completedTrips: Object.freeze(["completed"]),
});

function normalizeStatus(status) {
  return typeof status === "string" ? status.trim().toLowerCase() : "";
}

function normalizeStatusValues(statuses, fieldName) {
  if (!Array.isArray(statuses)) {
    throw new TypeError(`${fieldName} status values must be an array.`);
  }

  return statuses.map(normalizeStatus);
}

function hasStatus(record, statuses) {
  return statuses.some(
    (status) => normalizeStatus(status) === normalizeStatus(record.status)
  );
}

function getTripDateValue(trip) {
  return trip.scheduledAt ?? trip.scheduledDate ?? trip.date ?? trip.tripDate;
}

function toDate(value) {
  if (value instanceof Date) {
    return Number.isNaN(value.getTime()) ? null : value;
  }

  if (typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value)) {
    const [year, month, day] = value.split("-").map(Number);
    const date = new Date(year, month - 1, day);
    return Number.isNaN(date.getTime()) ? null : date;
  }

  if (typeof value === "string" || typeof value === "number") {
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? null : date;
  }

  return null;
}

function isSameCalendarDay(value, referenceDate) {
  const date = toDate(value);
  if (!date) {
    return false;
  }

  return (
    date.getFullYear() === referenceDate.getFullYear() &&
    date.getMonth() === referenceDate.getMonth() &&
    date.getDate() === referenceDate.getDate()
  );
}

async function readRecords(source, sourceName) {
  let records = source;

  if (typeof source === "function") {
    records = await source();
  } else if (source && typeof source.findAll === "function") {
    records = await source.findAll();
  }

  if (!Array.isArray(records)) {
    throw new TypeError(`${sourceName} data source must return an array.`);
  }

  return records;
}

function createDashboardService({
  vehicleRepository,
  bookingRepository,
  tripRepository,
  now = () => new Date(),
  statusValues = {},
  predicates = {},
} = {}) {
  const statuses = {
    activeVehicles: normalizeStatusValues(
      statusValues.activeVehicles || DEFAULT_STATUS_VALUES.activeVehicles,
      "activeVehicles"
    ),
    pendingBookings: normalizeStatusValues(
      statusValues.pendingBookings || DEFAULT_STATUS_VALUES.pendingBookings,
      "pendingBookings"
    ),
    delayedTrips: normalizeStatusValues(
      statusValues.delayedTrips || DEFAULT_STATUS_VALUES.delayedTrips,
      "delayedTrips"
    ),
    completedTrips: normalizeStatusValues(
      statusValues.completedTrips || DEFAULT_STATUS_VALUES.completedTrips,
      "completedTrips"
    ),
  };

  const isActiveVehicle =
    predicates.isActiveVehicle ||
    ((vehicle) => hasStatus(vehicle, statuses.activeVehicles));
  const isPendingBooking =
    predicates.isPendingBooking ||
    ((booking) => hasStatus(booking, statuses.pendingBookings));
  const isTodaysTrip =
    predicates.isTodaysTrip ||
    ((trip, context) => isSameCalendarDay(getTripDateValue(trip), context.today));
  const isDelayedTrip =
    predicates.isDelayedTrip ||
    ((trip) =>
      trip.isDelayed === true || hasStatus(trip, statuses.delayedTrips));
  const isCompletedTrip =
    predicates.isCompletedTrip ||
    ((trip) => hasStatus(trip, statuses.completedTrips));

  return {
    async getSummary() {
      const [vehicles, bookings, trips] = await Promise.all([
        readRecords(vehicleRepository, "Vehicle"),
        readRecords(bookingRepository, "Booking"),
        readRecords(tripRepository, "Trip"),
      ]);

      const today = toDate(await now());
      if (!today) {
        throw new TypeError("now must return a valid date.");
      }

      const context = { today };

      return createDashboardKpi({
        totalVehicles: vehicles.length,
        activeVehicles: vehicles.filter((vehicle) =>
          isActiveVehicle(vehicle, context)
        ).length,
        pendingBookings: bookings.filter((booking) =>
          isPendingBooking(booking, context)
        ).length,
        todaysTrips: trips.filter((trip) => isTodaysTrip(trip, context)).length,
        delayedTrips: trips.filter((trip) => isDelayedTrip(trip, context)).length,
        completedTrips: trips.filter((trip) =>
          isCompletedTrip(trip, context)
        ).length,
      });
    },
  };
}

module.exports = {
  DEFAULT_STATUS_VALUES,
  createDashboardService,
  isSameCalendarDay,
};
