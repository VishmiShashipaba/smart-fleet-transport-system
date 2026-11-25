// tripReportController.js
// Backend Sprint 2 – Delayed Trips API · Completed Trips API (Oshani)
//
// Endpoints (mounted at /api/trips, see routes/tripReportRoutes.js):
//   GET /api/trips/delayed            trips that are late right now, most late first
//   GET /api/trips/delayed/count      number for the "Delayed Trips" KPI card
//   GET /api/trips/completed          trips completed on a day (default: today)
//   GET /api/trips/completed/count    numbers for the "Completed Trips" KPI card
//
// How it works:
//   1. Load candidate trips from MongoDB (Trip model).
//   2. Use the Sprint 1 logic in utils/tripStatus.js to decide if a trip is
//      delayed / on time. Delay is calculated live, never trusted from a stored flag.
//   3. Send a JSON response.
//
// Errors are passed to next(err), so the team's global error handler sends them.
// An error with statusCode 400 means the request was wrong (bad query value).
//
// The controller is made by a factory function, so tests can give it fake trips
// and a fixed "now" time instead of a real database and clock.
//
// NOTE: Uses the Trip model fields plannedStart, plannedEnd, actualStart,
// actualEnd and isCancelled (same as Sprint 1). Match them to Yasith's Trip model
// when it is merged.

const {
  TRIP_STATUS,
  DELAY_GRACE_MINUTES,
  getDelayMinutes,
  isDelayed,
  getTripStatus,
  isCompletedOnTime,
  getTripProgress,
} = require("../utils/tripStatus");

const DEFAULT_LIMIT = 20;
const MAX_LIMIT = 100;

/* ---------------- helpers ---------------- */

// Error that the global error handler can turn into a 400 response
function badRequest(message) {
  const err = new Error(message);
  err.statusCode = 400;
  return err;
}

// Reads ?page= and ?limit= (page starts at 1, limit max 100)
function readPaging(query = {}) {
  const page = query.page === undefined ? 1 : Number(query.page);
  const limit = query.limit === undefined ? DEFAULT_LIMIT : Number(query.limit);
  if (!Number.isInteger(page) || page < 1) throw badRequest("page must be a whole number of 1 or more.");
  if (!Number.isInteger(limit) || limit < 1 || limit > MAX_LIMIT) {
    throw badRequest(`limit must be a whole number from 1 to ${MAX_LIMIT}.`);
  }
  return { page, limit };
}

// Cuts a list into one page and returns paging info
function paginate(list, { page, limit }) {
  const start = (page - 1) * limit;
  return {
    items: list.slice(start, start + limit),
    meta: { page, limit, total: list.length, totalPages: Math.ceil(list.length / limit) },
  };
}

// ?date=YYYY-MM-DD → that whole day. No date → today.
function readDayRange(query = {}, now = new Date()) {
  let day;
  if (query.date !== undefined) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(query.date)) throw badRequest("date must use the format YYYY-MM-DD.");
    const [y, m, d] = query.date.split("-").map(Number);
    day = new Date(y, m - 1, d);
    if (day.getFullYear() !== y || day.getMonth() !== m - 1 || day.getDate() !== d) {
      throw badRequest("date is not a real calendar date.");
    }
  } else {
    day = new Date(now);
  }
  const from = new Date(day.getFullYear(), day.getMonth(), day.getDate(), 0, 0, 0, 0);
  const to = new Date(day.getFullYear(), day.getMonth(), day.getDate(), 23, 59, 59, 999);
  return { from, to };
}

// Basic trip info shared by both APIs
function tripInfo(trip, now) {
  return {
    id: trip._id,
    vehicle: trip.vehicle || null,
    driver: trip.driver || null,
    plannedStart: trip.plannedStart,
    plannedEnd: trip.plannedEnd,
    actualStart: trip.actualStart || null,
    actualEnd: trip.actualEnd || null,
    status: getTripStatus(trip, now),
    progressPercent: getTripProgress(trip, now),
  };
}

/* ---------------- default database access ---------------- */

// Loaded only when the real API is used, so tests do not need MongoDB.
const mongoRepository = {
  // Not finished, not cancelled, and should already have started → may be late
  findOpenTrips(now) {
    const Trip = require("../models/Trip");
    return Trip.find({
      actualEnd: null,
      isCancelled: { $ne: true },
      plannedStart: { $lte: now },
    }).lean();
  },
  // Really finished (actualEnd) inside the time range
  findCompletedTrips({ from, to }) {
    const Trip = require("../models/Trip");
    return Trip.find({
      actualEnd: { $gte: from, $lte: to },
      isCancelled: { $ne: true },
    })
      .sort({ actualEnd: -1 })
      .lean();
  },
};

/* ---------------- controller factory ---------------- */

function createTripReportController({ repository = mongoRepository, getNow = () => new Date() } = {}) {
  // Shared by list + count, so the KPI card always matches the list
  async function getDelayedTrips() {
    const now = getNow();
    const trips = await repository.findOpenTrips(now);

    const delayed = trips
      .filter((trip) => isDelayed(trip, now))
      .map((trip) => ({ ...tripInfo(trip, now), delayMinutes: getDelayMinutes(trip, now) }))
      .sort((a, b) => b.delayMinutes - a.delayMinutes); // most late first

    const summary = {
      count: delayed.length,
      maxDelayMinutes: delayed.length ? delayed[0].delayMinutes : 0,
    };
    return { trips: delayed, summary, now };
  }

  async function getCompletedTrips(range) {
    const trips = await repository.findCompletedTrips(range);
    const completed = trips
      .filter((trip) => getTripStatus(trip) === TRIP_STATUS.COMPLETED)
      .map((trip) => ({
        ...tripInfo(trip),
        delayMinutes: getDelayMinutes(trip),
        onTime: isCompletedOnTime(trip),
      }));

    const onTime = completed.filter((t) => t.onTime).length;
    const summary = {
      count: completed.length,
      onTime,
      late: completed.length - onTime,
      // null when there are no trips: "no data" is not the same as "0 % on time"
      onTimeRatePercent: completed.length ? Math.round((onTime / completed.length) * 100) : null,
    };
    return { trips: completed, summary };
  }

  /* ----- request handlers ----- */

  // GET /api/trips/delayed?page=&limit=
  async function listDelayed(req, res, next) {
    try {
      const paging = readPaging(req.query);
      const { trips, summary, now } = await getDelayedTrips();
      const { items, meta } = paginate(trips, paging);
      res.status(200).json({
        success: true,
        message: trips.length ? "Delayed trips fetched successfully." : "No delayed trips right now.",
        data: items,
        summary,
        meta: { ...meta, graceMinutes: DELAY_GRACE_MINUTES, generatedAt: now },
      });
    } catch (err) {
      next(err);
    }
  }

  // GET /api/trips/delayed/count
  async function countDelayed(req, res, next) {
    try {
      const { summary, now } = await getDelayedTrips();
      res.status(200).json({
        success: true,
        message: "Delayed trips count calculated.",
        data: summary,
        meta: { graceMinutes: DELAY_GRACE_MINUTES, generatedAt: now },
      });
    } catch (err) {
      next(err);
    }
  }

  // GET /api/trips/completed?date=YYYY-MM-DD&page=&limit=
  async function listCompleted(req, res, next) {
    try {
      const paging = readPaging(req.query);
      const range = readDayRange(req.query, getNow());
      const { trips, summary } = await getCompletedTrips(range);
      const { items, meta } = paginate(trips, paging);
      res.status(200).json({
        success: true,
        message: trips.length ? "Completed trips fetched successfully." : "No completed trips on this day.",
        data: items,
        summary,
        meta: { ...meta, range, graceMinutes: DELAY_GRACE_MINUTES },
      });
    } catch (err) {
      next(err);
    }
  }

  // GET /api/trips/completed/count?date=YYYY-MM-DD
  async function countCompleted(req, res, next) {
    try {
      const range = readDayRange(req.query, getNow());
      const { summary } = await getCompletedTrips(range);
      res.status(200).json({
        success: true,
        message: "Completed trips count calculated.",
        data: summary,
        meta: { range, graceMinutes: DELAY_GRACE_MINUTES },
      });
    } catch (err) {
      next(err);
    }
  }

  return { getDelayedTrips, getCompletedTrips, listDelayed, countDelayed, listCompleted, countCompleted };
}

module.exports = {
  createTripReportController,
  readDayRange,
  readPaging,
  // default instance used by the real server (real database, real clock)
  tripReportController: createTripReportController(),
};
