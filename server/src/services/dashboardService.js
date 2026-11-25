import Dashboard from "../models/Dashboard.js";

export const DEFAULT_STATUS_VALUES = Object.freeze({
  bookings: Object.freeze({
    pending: Object.freeze(["pending", "waiting for approval", "awaiting approval"]),
    approved: Object.freeze(["approved", "confirmed"]),
    rejected: Object.freeze(["rejected"]),
  }),
  vehicles: Object.freeze({
    available: Object.freeze(["available"]),
    inUse: Object.freeze(["active", "in use", "on trip"]),
    maintenance: Object.freeze(["maintenance", "under maintenance"]),
  }),
  trips: Object.freeze({
    completed: Object.freeze(["completed"]),
    ongoing: Object.freeze(["in progress", "ongoing", "on the way"]),
    pending: Object.freeze(["pending", "planned", "scheduled"]),
    cancelled: Object.freeze(["cancelled", "canceled"]),
    delayed: Object.freeze(["delayed"]),
  }),
});

const TRIP_DATE_FIELDS = ["scheduledAt", "scheduledDate", "date", "tripDate"];

function normalizeStatus(status) {
  return typeof status === "string"
    ? status.trim().toLowerCase().replace(/[_-]+/g, " ").replace(/\s+/g, " ")
    : "";
}

function normalizeStatusValues(statusValues = {}) {
  const result = {};
  for (const [collection, categories] of Object.entries(DEFAULT_STATUS_VALUES)) {
    result[collection] = {};
    for (const [category, defaults] of Object.entries(categories)) {
      const configured = statusValues[collection]?.[category];
      if (configured !== undefined && !Array.isArray(configured)) {
        throw new TypeError(
          `${collection}.${category} status values must be an array.`
        );
      }
      const values = configured || defaults;
      if (values.some((value) => typeof value !== "string" || !value.trim())) {
        throw new TypeError(
          `${collection}.${category} status values must be non-empty strings.`
        );
      }
      result[collection][category] = values.map(normalizeStatus);
    }
  }
  return result;
}

function resolveStatusField(model, configuredField, modelName) {
  const field = configuredField || "status";
  if (typeof model.schema?.path !== "function" || !model.schema.path(field)) {
    const error = new Error(
      `${modelName} model does not define the status field "${field}".`
    );
    error.status = 503;
    throw error;
  }
  return field;
}

function resolveTripDateField(tripModel, configuredField) {
  if (configuredField) {
    const path = tripModel.schema?.path(configuredField);
    if (path?.instance === "Date") {
      return configuredField;
    }
    const error = new Error(
      `Trip model must define the configured date field "${configuredField}" as a Date.`
    );
    error.status = 503;
    throw error;
  }

  const field = TRIP_DATE_FIELDS.find((candidate) =>
    tripModel.schema?.path(candidate)?.instance === "Date"
  );
  if (!field) {
    const error = new Error(
      `Trip model must define a Date field for trip scheduling (tried: ${TRIP_DATE_FIELDS.join(", ")}).`
    );
    error.status = 503;
    throw error;
  }
  return field;
}

function startOfDay(date) {
  const start = new Date(date);
  start.setHours(0, 0, 0, 0);
  return start;
}

function buildPipeline({ statusField, tripDateField, todayStart, tomorrowStart }) {
  const facet = {
    total: [{ $count: "value" }],
    statuses: [{ $group: { _id: `$${statusField}`, count: { $sum: 1 } } }],
  };

  if (tripDateField) {
    facet.today = [
      { $match: { [tripDateField]: { $gte: todayStart, $lt: tomorrowStart } } },
      { $count: "value" },
    ];
  }

  return [{ $facet: facet }];
}

async function aggregateModel(model, options) {
  if (!model || typeof model.aggregate !== "function") {
    const error = new Error(
      `${options.name} model is not registered. Register the domain model before requesting dashboard data.`
    );
    error.status = 503;
    throw error;
  }

  const results = await model.aggregate(buildPipeline(options)).exec();
  const result = results?.[0];
  if (!result || !Array.isArray(result.statuses) || !Array.isArray(result.total)) {
    throw new TypeError(`${options.name} aggregation returned an invalid result.`);
  }
  for (const status of result.statuses) {
    if (!status || !Number.isInteger(status.count) || status.count < 0) {
      throw new TypeError(`${options.name} aggregation returned an invalid status count.`);
    }
  }
  if (
    result.total.length > 1 ||
    result.total.some(
      ({ value }) => !Number.isInteger(value) || value < 0
    )
  ) {
    throw new TypeError(`${options.name} aggregation returned an invalid total.`);
  }
  if (
    options.tripDateField &&
    (!Array.isArray(result.today) ||
      result.today.length > 1 ||
      result.today.some(
        ({ value }) => !Number.isInteger(value) || value < 0
      ))
  ) {
    throw new TypeError(`${options.name} aggregation returned an invalid today's count.`);
  }
  const groupedTotal = result.statuses.reduce(
    (total, status) => total + status.count,
    0
  );
  if (groupedTotal !== (result.total[0]?.value ?? 0)) {
    throw new TypeError(`${options.name} status totals do not match its record total.`);
  }
  return result;
}

function countStatuses(statusCounts, categories) {
  const counts = Object.fromEntries(
    [...Object.keys(categories), "other"].map((key) => [key, 0])
  );

  for (const record of statusCounts) {
    const status = normalizeStatus(record._id);
    const category = Object.entries(categories).find(([, values]) =>
      values.includes(status)
    )?.[0];
    counts[category || "other"] += record.count;
  }
  return counts;
}

function totalCount(result) {
  return result.total[0]?.value ?? 0;
}

function todayCount(result) {
  const count = result.today?.[0]?.value ?? 0;
  if (!Number.isInteger(count) || count < 0) {
    throw new TypeError("Trip aggregation returned an invalid today's count.");
  }
  return count;
}

export function createDashboardService({
  models,
  getModels,
  now = () => new Date(),
  statusValues = {},
  fields = {},
} = {}) {
  const statuses = normalizeStatusValues(statusValues);
  const resolveModels = getModels || (() => models || {});

  return {
    async getSummary() {
      const resolvedModels = resolveModels();
      const { Vehicle, Booking, Trip } = resolvedModels || {};
      if (!Vehicle || !Booking || !Trip) {
        const missing = [
          ["Vehicle", Vehicle],
          ["Booking", Booking],
          ["Trip", Trip],
        ]
          .filter(([, model]) => !model)
          .map(([name]) => name);
        const error = new Error(
          `Dashboard data source is unavailable: ${missing.join(", ")} model(s) are not registered.`
        );
        error.status = 503;
        throw error;
      }
      const today = new Date(await now());
      if (Number.isNaN(today.getTime())) {
        throw new TypeError("now must return a valid date.");
      }

      const todayStart = startOfDay(today);
      const tomorrowStart = new Date(todayStart);
      tomorrowStart.setDate(tomorrowStart.getDate() + 1);
      const tripDateField = resolveTripDateField(Trip, fields.tripDate);

      const [vehicleResult, bookingResult, tripResult] = await Promise.all([
        aggregateModel(Vehicle, {
          name: "Vehicle",
          statusField: resolveStatusField(Vehicle, fields.vehicleStatus, "Vehicle"),
          todayStart,
          tomorrowStart,
        }),
        aggregateModel(Booking, {
          name: "Booking",
          statusField: resolveStatusField(Booking, fields.bookingStatus, "Booking"),
          todayStart,
          tomorrowStart,
        }),
        aggregateModel(Trip, {
          name: "Trip",
          statusField: resolveStatusField(Trip, fields.tripStatus, "Trip"),
          tripDateField,
          todayStart,
          tomorrowStart,
        }),
      ]);

      return new Dashboard({
        bookings: {
          total: totalCount(bookingResult),
          ...countStatuses(bookingResult.statuses, statuses.bookings),
        },
        vehicles: {
          total: totalCount(vehicleResult),
          ...countStatuses(vehicleResult.statuses, statuses.vehicles),
        },
        trips: {
          total: totalCount(tripResult),
          today: todayCount(tripResult),
          ...countStatuses(tripResult.statuses, statuses.trips),
        },
      }).toJSON();
    },
  };
}

export { normalizeStatus, resolveTripDateField };
