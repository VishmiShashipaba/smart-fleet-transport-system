// tripReportController.js
// Backend Sprint 2 ΓÇô Delayed Trips API ┬╖ Completed Trips API (Oshani)
//
// Endpoints (mounted at /api/trips, see routes/tripReportRoutes.js):
//   GET /api/trips/delayed            trips that are late right now, most late first
//   GET /api/trips/delayed/count      number for the "Delayed Trips" KPI card
//   GET /api/trips/completed          completed trips of a day (default: today)
//   GET /api/trips/completed/count    numbers for the "Completed Trips" KPI card
//
// How it works:
//   1. Load candidate trips from MongoDB (Trip model).
//   2. Turn each trip's date + departureTime / arrivalTime into real times.
//   3. Use the Sprint 1 logic in utils/tripStatus.js to decide if a trip is
//      delayed / on time. Delay is calculated live, never trusted from a stored flag.
//   4. Send a JSON response. Errors go to next(err) ΓåÆ the global error handler.
//
// The controller is made by a factory function, so tests can give it fake trips
// and a fixed "now" time instead of a real database and clock.

import Trip from "../models/Trip.js";
import {
  TRIP_STATUS,
  DELAY_GRACE_MINUTES,
  getDelayMinutes,
  isDelayed,
  getTripStatus,
  isCompletedOnTime,
  getTripProgress,
} from "../utils/tripStatus.js";

const DEFAULT_LIMIT = 20;
const MAX_LIMIT = 100;

// The business works on Sri Lanka time (UTC+05:30, no daylight saving).
// "Today" must be the Sri Lanka day even when the server runs in UTC (cloud hosting).
// Can be changed with the TZ_OFFSET_MINUTES environment variable.
const TZ_OFFSET_MINUTES = Number(process.env.TZ_OFFSET_MINUTES ?? 330);
const DAY_MS = 24 * 60 * 60 * 1000;
const OFFSET_TEXT = (() => {
  const sign = TZ_OFFSET_MINUTES < 0 ? "-" : "+";
  const abs = Math.abs(TZ_OFFSET_MINUTES);
  return `${sign}${String(Math.floor(abs / 60)).padStart(2, "0")}:${String(abs % 60).padStart(2, "0")}`;
})();

/* ---------------- helpers ---------------- */

// Error that the global error handler turns into a 400 response
function badRequest(message) {
  const err = new Error(message);
  err.statusCode = 400;
  return err;
}

// Reads ?page= and ?limit= (page starts at 1, limit max 100)
export function readPaging(query = {}) {
  const page = query.page === undefined ? 1 : typeof query.page === "string" ? Number(query.page) : NaN;
  const limit = query.limit === undefined ? DEFAULT_LIMIT : typeof query.limit === "string" ? Number(query.limit) : NaN;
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

// "YYYY-MM-DD" of a moment, in business (Sri Lanka) time
export function businessDay(moment = new Date()) {
  return new Date(new Date(moment).getTime() + TZ_OFFSET_MINUTES * 60000).toISOString().slice(0, 10);
}

// ?date=YYYY-MM-DD ΓåÆ that whole day. No date ΓåÆ today. (Sri Lanka time)
export function readDayRange(query = {}, now = new Date()) {
  let day;
  if (query.date !== undefined) {
    if (typeof query.date !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(query.date)) {
      throw badRequest("date must use the format YYYY-MM-DD.");
    }
    const [y, m, d] = query.date.split("-").map(Number);
    const check = new Date(Date.UTC(y, m - 1, d));
    if (check.getUTCFullYear() !== y || check.getUTCMonth() !== m - 1 || check.getUTCDate() !== d) {
      throw badRequest("date is not a real calendar date.");
    }
    day = query.date;
  } else {
    day = businessDay(now);
  }
  const from = new Date(`${day}T00:00:00${OFFSET_TEXT}`);
  const to = new Date(from.getTime() + DAY_MS - 1);
  return { day, from, to };
}

/* ---------------- Trip model ΓåÆ times for the Sprint 1 logic ---------------- */

// date "2026-11-20" + time "09:30" ΓåÆ a real Date (Sri Lanka time). null if missing/invalid.
function toMoment(date, time) {
  if (typeof date !== "string" || typeof time !== "string") return null;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !/^\d{1,2}:\d{2}$/.test(time.trim())) return null;
  const [h, m] = time.trim().split(":");
  const result = new Date(`${date}T${h.padStart(2, "0")}:${m}:00${OFFSET_TEXT}`);
  return Number.isNaN(result.getTime()) ? null : result;
}

// Trip statuses used by the admin Trip Planning screen
function statusKind(status) {
  const s = String(status || "Planned").trim().toLowerCase();
  if (s === "completed") return "completed";
  if (s === "cancelled" || s === "canceled") return "cancelled";
  if (s === "in progress" || s === "in transit" || s === "in-progress") return "started";
  return "planned";
}

// Builds the object the Sprint 1 logic needs from a Trip document.
// The Trip model has no "real start / real end" fields yet, so:
//   - a started trip is treated as started on time (delay counts from the planned arrival)
//   - a completed trip's finish time is the moment it was marked Completed (updatedAt)
export function toTripTimes(doc) {
  const plannedStart = toMoment(doc.date, doc.departureTime);
  const plannedEnd = toMoment(doc.date, doc.arrivalTime);
  const kind = statusKind(doc.status);
  return {
    plannedStart,
    plannedEnd,
    actualStart: kind === "started" || kind === "completed" ? doc.actualStart || plannedStart : null,
    actualEnd: kind === "completed" ? doc.actualEnd || doc.updatedAt || plannedEnd : null,
    isCancelled: kind === "cancelled",
  };
}

// A trip with missing or broken times must not crash a whole KPI.
function isReadableTrip(times, now) {
  try {
    getDelayMinutes(times, now);
    return true;
  } catch {
    return false;
  }
}

// Basic trip info shared by both APIs
function tripInfo(doc, times, now) {
  return {
    id: String(doc._id),
    route: doc.route || [doc.origin, doc.destination].filter(Boolean).join(" - "),
    origin: doc.origin || null,
    destination: doc.destination || null,
    vehicleId: doc.vehicleId || null,
    bookingId: doc.bookingId || null,
    date: doc.date,
    departureTime: doc.departureTime,
    arrivalTime: doc.arrivalTime,
    status: doc.status, // as saved in the database
    calculatedStatus: getTripStatus(times, now), // live: Scheduled / In transit / Delayed / Completed / Cancelled
    progressPercent: getTripProgress(times, now),
  };
}

/* ---------------- default database access ---------------- */

const OPEN_STATUSES = [/^planned$/i, /^in[ -]?(progress|transit)$/i];

export const mongoRepository = {
  // Not finished, not cancelled, and planned for today or earlier ΓåÆ may be late
  findOpenTrips(now) {
    return Trip.find({ status: { $in: OPEN_STATUSES }, date: { $lte: businessDay(now) } }).lean();
  },
  // Completed trips planned for that day
  findCompletedTrips({ day }) {
    return Trip.find({ status: /^completed$/i, date: day }).sort({ updatedAt: -1 }).lean();
  },
};

/* ---------------- controller factory ---------------- */

export function createTripReportController({ repository = mongoRepository, getNow = () => new Date() } = {}) {
  // Shared by list + count, so the KPI card always matches the list
  async function getDelayedTrips() {
    const now = getNow();
    const loaded = await repository.findOpenTrips(now);
    const readable = loaded
      .map((doc) => ({ doc, times: toTripTimes(doc) }))
      .filter(({ times }) => isReadableTrip(times, now));

    const delayed = readable
      .filter(({ times }) => isDelayed(times, now))
      .map(({ doc, times }) => ({ ...tripInfo(doc, times, now), delayMinutes: getDelayMinutes(times, now) }))
      .sort((a, b) => b.delayMinutes - a.delayMinutes); // most late first

    const summary = {
      count: delayed.length,
      maxDelayMinutes: delayed.length ? delayed[0].delayMinutes : 0,
    };
    return { trips: delayed, summary, now, skippedInvalidTrips: loaded.length - readable.length };
  }

  async function getCompletedTrips(range) {
    const now = getNow();
    const loaded = await repository.findCompletedTrips(range);
    const readable = loaded
      .map((doc) => ({ doc, times: toTripTimes(doc) }))
      .filter(({ times }) => isReadableTrip(times, now));

    const completed = readable
      .filter(({ times }) => getTripStatus(times, now) === TRIP_STATUS.COMPLETED)
      .map(({ doc, times }) => ({
        ...tripInfo(doc, times, now),
        completedAt: times.actualEnd,
        delayMinutes: getDelayMinutes(times, now),
        onTime: isCompletedOnTime(times),
      }));

    const onTime = completed.filter((t) => t.onTime).length;
    const summary = {
      count: completed.length,
      onTime,
      late: completed.length - onTime,
      // null when there are no trips: "no data" is not the same as "0 % on time"
      onTimeRatePercent: completed.length ? Math.round((onTime / completed.length) * 100) : null,
    };
    return { trips: completed, summary, skippedInvalidTrips: loaded.length - readable.length };
  }

  /* ----- request handlers ----- */

  // GET /api/trips/delayed?page=&limit=
  async function listDelayed(req, res, next) {
    try {
      const paging = readPaging(req.query);
      const { trips, summary, now, skippedInvalidTrips } = await getDelayedTrips();
      const { items, meta } = paginate(trips, paging);
      res.status(200).json({
        success: true,
        message: trips.length ? "Delayed trips fetched successfully." : "No delayed trips right now.",
        data: items,
        summary,
        meta: { ...meta, graceMinutes: DELAY_GRACE_MINUTES, generatedAt: now, skippedInvalidTrips },
      });
    } catch (err) {
      next(err);
    }
  }

  // GET /api/trips/delayed/count
  async function countDelayed(req, res, next) {
    try {
      const { summary, now, skippedInvalidTrips } = await getDelayedTrips();
      res.status(200).json({
        success: true,
        message: "Delayed trips count calculated.",
        data: summary,
        meta: { graceMinutes: DELAY_GRACE_MINUTES, generatedAt: now, skippedInvalidTrips },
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
      const { trips, summary, skippedInvalidTrips } = await getCompletedTrips(range);
      const { items, meta } = paginate(trips, paging);
      res.status(200).json({
        success: true,
        message: trips.length ? "Completed trips fetched successfully." : "No completed trips on this day.",
        data: items,
        summary,
        meta: { ...meta, range, graceMinutes: DELAY_GRACE_MINUTES, skippedInvalidTrips },
      });
    } catch (err) {
      next(err);
    }
  }

  // GET /api/trips/completed/count?date=YYYY-MM-DD
  async function countCompleted(req, res, next) {
    try {
      const range = readDayRange(req.query, getNow());
      const { summary, skippedInvalidTrips } = await getCompletedTrips(range);
      res.status(200).json({
        success: true,
        message: "Completed trips count calculated.",
        data: summary,
        meta: { range, graceMinutes: DELAY_GRACE_MINUTES, skippedInvalidTrips },
      });
    } catch (err) {
      next(err);
    }
  }

  return { getDelayedTrips, getCompletedTrips, listDelayed, countDelayed, listCompleted, countCompleted };
}

// Default instance used by the real server (real database, real clock)
export const tripReportController = createTripReportController();
