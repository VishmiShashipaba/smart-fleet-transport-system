/**
 * ============================================================================
 *  Trip Status Service
 *  Owner: Oshani  |  Backend Sprint 1
 *  Tasks: Trip Status Logic · Delayed Trip Calculation · Completed Trip Calculation
 * ============================================================================
 *
 *  What this file does
 *  -------------------
 *  1. Decides what status a trip should have (PLANNED → IN_PROGRESS → COMPLETED).
 *  2. Calculates how late a trip is (delay in minutes) and whether it counts as "delayed".
 *  3. Calculates the results of a completed trip (duration, delay, on time or late).
 *  4. Builds summaries used by the dashboard KPI cards.
 *
 *  Important design rule
 *  ---------------------
 *  Every function here is a "pure function": it only uses the values passed in
 *  and does not read or write the database. This makes the logic:
 *    - easy to test (no database needed),
 *    - easy to reuse (APIs, background jobs and reports all use the same rules),
 *    - predictable (same input → same output).
 *
 *  The database work is done by tripStatus.repository.js (Sprint 2).
 */

import {
  ACTIVE_TRIP_STATUSES,
  ALLOWED_TRIP_TRANSITIONS,
  DELAY_RULES,
  DELAY_SEVERITY,
  FINISHED_STOP_STATUSES,
  STOP_STATUS,
  TRIP_STATUS,
} from "../constants/tripStatus.constants.js";
import { roadKm, travelMinutes } from "../utils/geo.js";
import { addMinutes, minutesBetween } from "../utils/time.js";

/* ------------------------------------------------------------------------- */
/*  Small helpers                                                            */
/* ------------------------------------------------------------------------- */

/** Returns a value as a Date, or null if it is empty / invalid. */
function toDate(value) {
  if (!value) return null;
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? null : d;
}

/** A store reference can be an id ("STR-01") or a populated object ({ _id, location }). */
function storeIdOf(store) {
  return String(store?._id ?? store ?? "");
}

/** Finds a store's { lat, lng } from a Map or a plain object of stores. */
function locationOf(storeLocations, store) {
  // If the stop's store is already populated with a location, use it directly
  if (store?.location?.lat != null) return store.location;
  if (!storeLocations) return null;
  const id = storeIdOf(store);
  const found = storeLocations instanceof Map ? storeLocations.get(id) : storeLocations[id];
  return found?.location ?? found ?? null;
}

const round1 = (n) => Math.round(n * 10) / 10;

/* ------------------------------------------------------------------------- */
/*  1. TRIP STATUS LOGIC                                                     */
/* ------------------------------------------------------------------------- */

/** True if a stop needs no more work (COMPLETED or SKIPPED). */
export function isStopFinished(stop) {
  return FINISHED_STOP_STATUSES.includes(stop?.status);
}

/** The first stop that is not finished yet, or null when all stops are done. */
export function getNextStop(trip) {
  return (trip?.stops || []).find((stop) => !isStopFinished(stop)) || null;
}

/** True when the trip has stops and every one of them is finished. */
export function areAllStopsFinished(trip) {
  const stops = trip?.stops || [];
  return stops.length > 0 && stops.every(isStopFinished);
}

/** Checks if a trip may move from one status to another. */
export function canChangeStatus(fromStatus, toStatus) {
  return (ALLOWED_TRIP_TRANSITIONS[fromStatus] || []).includes(toStatus);
}

/**
 * Same as canChangeStatus, but throws a clear error when the change is not allowed.
 * Use it before saving a status change.
 */
export function assertStatusChange(fromStatus, toStatus) {
  if (!canChangeStatus(fromStatus, toStatus)) {
    const error = new Error(`Trip status cannot change from ${fromStatus} to ${toStatus}.`);
    error.statusCode = 409;
    throw error;
  }
}

/**
 * Works out the correct status of a trip from its stops.
 *
 * Rules:
 *  - CANCELLED and COMPLETED are final: they never change back.
 *  - IN_PROGRESS and all stops finished            → COMPLETED
 *  - Trip started, or any stop has progress        → IN_PROGRESS
 *  - Otherwise                                     → PLANNED
 *
 *  The result is always an allowed change (see ALLOWED_TRIP_TRANSITIONS):
 *  a PLANNED trip whose stops are all finished moves to IN_PROGRESS first,
 *  and becomes COMPLETED on the next check - never PLANNED → COMPLETED.
 */
export function determineTripStatus(trip) {
  if (trip.status === TRIP_STATUS.CANCELLED || trip.status === TRIP_STATUS.COMPLETED) {
    return trip.status;
  }
  if (trip.status === TRIP_STATUS.IN_PROGRESS && areAllStopsFinished(trip)) {
    return TRIP_STATUS.COMPLETED;
  }

  const hasProgress = (trip.stops || []).some((stop) => stop.status !== STOP_STATUS.PENDING);
  if (trip.actualStart || hasProgress) return TRIP_STATUS.IN_PROGRESS;

  return TRIP_STATUS.PLANNED;
}

/**
 * Booking status that follows from the trip's stops.
 * (Bookings move along with the stop where they are picked up and dropped off.)
 */
export function determineBookingStatus(bookingId, trip) {
  if (trip.status === TRIP_STATUS.CANCELLED) return "APPROVED"; // goes back to the waiting list
  const id = String(bookingId);
  const pickupStop = trip.stops.find((s) => (s.pickups || []).map(String).includes(id));
  const dropStop = trip.stops.find((s) => (s.dropoffs || []).map(String).includes(id));
  if (dropStop?.status === STOP_STATUS.COMPLETED) return "DELIVERED";
  if (pickupStop?.status === STOP_STATUS.COMPLETED) return "IN_TRANSIT";
  return "SCHEDULED";
}

/** Percentage of stops finished (0 - 100). */
export function calculateProgress(trip) {
  const stops = trip?.stops || [];
  if (!stops.length) return 0;
  return Math.round((stops.filter(isStopFinished).length / stops.length) * 100);
}

/* ------------------------------------------------------------------------- */
/*  2. DELAYED TRIP CALCULATION                                              */
/* ------------------------------------------------------------------------- */

/** Turns a number of late minutes into a severity level for the UI. */
export function getDelaySeverity(delayMinutes, graceMinutes = DELAY_RULES.GRACE_MINUTES) {
  if (delayMinutes <= graceMinutes) return DELAY_SEVERITY.NONE;
  if (delayMinutes <= DELAY_RULES.MODERATE_FROM_MINUTES) return DELAY_SEVERITY.MINOR;
  if (delayMinutes <= DELAY_RULES.SEVERE_FROM_MINUTES) return DELAY_SEVERITY.MODERATE;
  return DELAY_SEVERITY.SEVERE;
}

/**
 * Predicts when the vehicle will reach a target store using its last GPS point.
 *
 * The vehicle was at the GPS point at `recordedAt`, so:
 *     estimated arrival = recordedAt + driving time from that point
 * If that time has already passed and the driver has not arrived, the earliest
 * possible arrival is "now".
 */
function estimateArrivalFromGps(vehicleLocation, target, now, averageSpeedKmh) {
  const km = roadKm(vehicleLocation, target);
  // Use the real speed only when the vehicle is clearly moving
  const speed = vehicleLocation.speedKmh > 5 ? vehicleLocation.speedKmh : averageSpeedKmh;
  const gpsTime = toDate(vehicleLocation.recordedAt) || now;
  const eta = addMinutes(gpsTime, travelMinutes(km, speed));
  return eta < now ? new Date(now) : eta;
}

/**
 * Calculates how late a trip is.
 *
 * @param trip    { status, plannedStart, plannedEnd, actualStart, actualEnd, stops[] }
 * @param options {
 *   storeLocations   Map or object: storeId -> { location: { lat, lng } }
 *   vehicleLocation  latest GPS point { lat, lng, speedKmh, recordedAt } or null
 *   now              current time (can be changed for testing)
 *   graceMinutes     late by this much or less still counts as on time (default 10)
 *   averageSpeedKmh  speed used when the real speed is unknown (default 40)
 * }
 *
 * @returns {
 *   delayMinutes      0 or more
 *   isDelayed         true when delayMinutes > graceMinutes
 *   severity          NONE | MINOR | MODERATE | SEVERE
 *   estimatedArrival  predicted arrival at the next stop (or null)
 *   nextStop          the next unfinished stop (or null)
 *   basedOn           how the delay was worked out (useful for the UI and for debugging)
 * }
 *
 * How the delay is worked out for each status:
 *   PLANNED      not started yet       → now − plannedStart        (only after start time)
 *   IN_PROGRESS  at a stop             → actualArrival − plannedArrival of that stop
 *                driving with GPS      → predicted arrival − plannedArrival of next stop
 *                driving without GPS   → now − plannedArrival (only after planned time)
 *   COMPLETED                          → actualEnd − plannedEnd
 *   CANCELLED                          → 0
 */
export function calculateDelay(trip, options = {}) {
  const {
    storeLocations = null,
    vehicleLocation = null,
    now = new Date(),
    graceMinutes = DELAY_RULES.GRACE_MINUTES,
    averageSpeedKmh = 40,
  } = options;

  let delayMinutes = 0;
  let estimatedArrival = null;
  let nextStop = null;
  let basedOn = "NONE";

  switch (trip.status) {
    case TRIP_STATUS.CANCELLED:
      break;

    case TRIP_STATUS.COMPLETED: {
      const end = toDate(trip.actualEnd);
      const plannedEnd = toDate(trip.plannedEnd);
      if (end && plannedEnd) {
        delayMinutes = Math.max(0, minutesBetween(plannedEnd, end));
        basedOn = "ACTUAL_END";
      }
      break;
    }

    case TRIP_STATUS.PLANNED: {
      nextStop = trip.stops?.[0] || null;
      const plannedStart = toDate(trip.plannedStart);
      if (plannedStart && now > plannedStart) {
        delayMinutes = minutesBetween(plannedStart, now);
        basedOn = "LATE_START";
      }
      // The first stop will be reached late by the same amount
      const firstArrival = toDate(nextStop?.plannedArrival);
      if (firstArrival) estimatedArrival = addMinutes(firstArrival, delayMinutes);
      break;
    }

    case TRIP_STATUS.IN_PROGRESS: {
      nextStop = getNextStop(trip);
      if (!nextStop) break; // every stop finished - status will become COMPLETED

      const plannedArrival = toDate(nextStop.plannedArrival);

      if (nextStop.status === STOP_STATUS.ARRIVED) {
        // Already at the stop: the delay is how late it really arrived
        estimatedArrival = toDate(nextStop.actualArrival) || now;
        basedOn = "ACTUAL_ARRIVAL";
      } else {
        const target = locationOf(storeLocations, nextStop.store);
        if (vehicleLocation?.lat != null && target) {
          estimatedArrival = estimateArrivalFromGps(vehicleLocation, target, now, averageSpeedKmh);
          basedOn = "GPS";
        } else if (plannedArrival) {
          // No GPS: assume on schedule until the planned time has passed
          estimatedArrival = plannedArrival > now ? plannedArrival : new Date(now);
          basedOn = "SCHEDULE";
        }
      }

      if (plannedArrival && estimatedArrival) {
        delayMinutes = Math.max(0, minutesBetween(plannedArrival, estimatedArrival));
      }
      break;
    }

    default:
      break;
  }

  return {
    delayMinutes,
    isDelayed: delayMinutes > graceMinutes,
    severity: getDelaySeverity(delayMinutes, graceMinutes),
    estimatedArrival,
    nextStop,
    basedOn,
  };
}

/** Shortcut: true when the trip is still active and counts as delayed right now. */
export function isTripDelayed(trip, options = {}) {
  if (!ACTIVE_TRIP_STATUSES.includes(trip.status)) return false;
  return calculateDelay(trip, options).isDelayed;
}

/* ------------------------------------------------------------------------- */
/*  3. COMPLETED TRIP CALCULATION                                            */
/* ------------------------------------------------------------------------- */

/**
 * Calculates the final results of a completed trip.
 *
 * @returns {
 *   plannedDurationMinutes  plannedEnd − plannedStart
 *   actualDurationMinutes   actualEnd − actualStart  (null if a time is missing)
 *   startDelayMinutes       how late the driver started (0 if on time / early)
 *   delayMinutes            how late the trip finished (0 if on time / early)
 *   finishedOnTime          true when delayMinutes <= graceMinutes
 *   severity                NONE | MINOR | MODERATE | SEVERE
 *   totalStops, completedStops, skippedStops, lateStops
 * }
 * Returns null if the trip is not COMPLETED.
 */
export function calculateCompletedTrip(trip, { graceMinutes = DELAY_RULES.GRACE_MINUTES } = {}) {
  if (trip.status !== TRIP_STATUS.COMPLETED) return null;

  const plannedStart = toDate(trip.plannedStart);
  const plannedEnd = toDate(trip.plannedEnd);
  const actualStart = toDate(trip.actualStart);
  const actualEnd = toDate(trip.actualEnd);
  const stops = trip.stops || [];

  const delayMinutes = plannedEnd && actualEnd ? Math.max(0, minutesBetween(plannedEnd, actualEnd)) : 0;

  // A stop is "late" when the vehicle arrived later than planned (beyond the grace time)
  const lateStops = stops.filter((stop) => {
    const planned = toDate(stop.plannedArrival);
    const actual = toDate(stop.actualArrival);
    return planned && actual && minutesBetween(planned, actual) > graceMinutes;
  }).length;

  return {
    plannedDurationMinutes: plannedStart && plannedEnd ? minutesBetween(plannedStart, plannedEnd) : null,
    actualDurationMinutes: actualStart && actualEnd ? minutesBetween(actualStart, actualEnd) : null,
    startDelayMinutes: plannedStart && actualStart ? Math.max(0, minutesBetween(plannedStart, actualStart)) : 0,
    delayMinutes,
    finishedOnTime: delayMinutes <= graceMinutes,
    severity: getDelaySeverity(delayMinutes, graceMinutes),
    totalStops: stops.length,
    completedStops: stops.filter((s) => s.status === STOP_STATUS.COMPLETED).length,
    skippedStops: stops.filter((s) => s.status === STOP_STATUS.SKIPPED).length,
    lateStops,
  };
}

/* ------------------------------------------------------------------------- */
/*  4. SUMMARIES FOR KPI CARDS                                               */
/* ------------------------------------------------------------------------- */

/**
 * Summary of a list of completed-trip results (from calculateCompletedTrip).
 * Used by the "Completed Trips" KPI card and report.
 */
export function summariseCompletedTrips(results) {
  const list = results.filter(Boolean);
  const late = list.filter((r) => !r.finishedOnTime);
  const onTime = list.length - late.length;

  return {
    total: list.length,
    onTime,
    late: late.length,
    // null (not 0) when there are no trips - "no data" is different from "0% on time"
    onTimeRatePercent: list.length ? round1((onTime / list.length) * 100) : null,
    averageDelayMinutes: late.length ? round1(late.reduce((sum, r) => sum + r.delayMinutes, 0) / late.length) : 0,
    maxDelayMinutes: list.reduce((max, r) => Math.max(max, r.delayMinutes), 0),
    skippedStops: list.reduce((sum, r) => sum + r.skippedStops, 0),
  };
}

/**
 * Summary of a list of delay results (from calculateDelay) for trips that are delayed.
 * Used by the "Delayed Trips" KPI card.
 */
export function summariseDelayedTrips(delays) {
  const list = delays.filter((d) => d?.isDelayed);
  const bySeverity = { MINOR: 0, MODERATE: 0, SEVERE: 0 };
  list.forEach((d) => {
    if (bySeverity[d.severity] !== undefined) bySeverity[d.severity] += 1;
  });

  return {
    total: list.length,
    averageDelayMinutes: list.length ? round1(list.reduce((sum, d) => sum + d.delayMinutes, 0) / list.length) : 0,
    maxDelayMinutes: list.reduce((max, d) => Math.max(max, d.delayMinutes), 0),
    bySeverity,
  };
}
