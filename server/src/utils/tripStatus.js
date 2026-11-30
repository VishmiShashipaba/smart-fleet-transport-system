// tripStatus.js
// Backend Sprint 1 ΓÇô Trip Status Logic (Oshani)
//
// Works out the status of a trip (Scheduled, In transit, Delayed, Completed, Cancelled)
// and how late a trip is. These are plain functions with no database code,
// so they can be used later in the trip controller, routes and reports.
//
// A trip object needs these fields (dates can be Date objects or date strings):
//   plannedStart  - when the trip should start
//   plannedEnd    - when the trip should arrive (ETA)
//   actualStart   - when the trip really started (empty if not started)
//   actualEnd     - when the trip really arrived (empty if not finished)
//   isCancelled   - true if the trip was cancelled (optional)
//
// NOTE: The field names will be matched to Yasith's Trip model when it is ready.

// All trip statuses in one place, so we never type them wrong
const TRIP_STATUS = {
  SCHEDULED: "Scheduled",
  IN_TRANSIT: "In transit",
  DELAYED: "Delayed",
  COMPLETED: "Completed",
  CANCELLED: "Cancelled",
};

// A trip is only "late" after this many minutes (small delays are allowed)
const DELAY_GRACE_MINUTES = 15;

// Change a date string or Date into milliseconds. Returns null if there is no date.
function toTime(value) {
  if (value === undefined || value === null || value === "") return null;
  const time = new Date(value).getTime();
  if (Number.isNaN(time)) {
    throw new Error("Invalid date: " + value);
  }
  return time;
}

// Number of whole minutes from "from" to "to" (can be negative)
function minutesBetween(from, to) {
  return Math.round((to - from) / 60000);
}

// Check that a trip has the dates we need
function checkTrip(trip) {
  if (!trip) throw new Error("Trip is required");
  const plannedStart = toTime(trip.plannedStart);
  const plannedEnd = toTime(trip.plannedEnd);
  if (plannedStart === null || plannedEnd === null) {
    throw new Error("Trip needs plannedStart and plannedEnd");
  }
  if (plannedEnd < plannedStart) {
    throw new Error("plannedEnd cannot be before plannedStart");
  }
  return { plannedStart, plannedEnd };
}

// How many minutes late the trip is right now (0 if it is on time).
//  - Not started yet: late if it should have already started
//  - On the road:     late if it should have already arrived
//  - Finished:        how late it arrived
function getDelayMinutes(trip, now = new Date()) {
  const { plannedStart, plannedEnd } = checkTrip(trip);
  const nowTime = toTime(now);
  const actualStart = toTime(trip.actualStart);
  const actualEnd = toTime(trip.actualEnd);

  if (trip.isCancelled) return 0;

  let delay;
  if (actualEnd !== null) {
    delay = minutesBetween(plannedEnd, actualEnd); // finished
  } else if (actualStart !== null) {
    delay = minutesBetween(plannedEnd, nowTime); // on the road
  } else {
    delay = minutesBetween(plannedStart, nowTime); // not started yet
  }

  return delay > 0 ? delay : 0;
}

// True if the trip is more than DELAY_GRACE_MINUTES late
function isDelayed(trip, now = new Date()) {
  return getDelayMinutes(trip, now) > DELAY_GRACE_MINUTES;
}

// The main function: what is the status of this trip now?
function getTripStatus(trip, now = new Date()) {
  checkTrip(trip);

  if (trip.isCancelled) return TRIP_STATUS.CANCELLED;
  if (toTime(trip.actualEnd) !== null) return TRIP_STATUS.COMPLETED;
  if (isDelayed(trip, now)) return TRIP_STATUS.DELAYED;
  if (toTime(trip.actualStart) !== null) return TRIP_STATUS.IN_TRANSIT;
  return TRIP_STATUS.SCHEDULED;
}

// For a completed trip: did it arrive on time? (null if it is not completed)
function isCompletedOnTime(trip) {
  checkTrip(trip);
  if (toTime(trip.actualEnd) === null) return null;
  return getDelayMinutes(trip) <= DELAY_GRACE_MINUTES;
}

// Trip progress in percent (0 ΓÇô 100), using the planned travel time
function getTripProgress(trip, now = new Date()) {
  const { plannedStart, plannedEnd } = checkTrip(trip);
  const actualStart = toTime(trip.actualStart);

  if (toTime(trip.actualEnd) !== null) return 100;
  if (actualStart === null || trip.isCancelled) return 0;

  const plannedMinutes = minutesBetween(plannedStart, plannedEnd);
  if (plannedMinutes === 0) return 99;

  const travelledMinutes = minutesBetween(actualStart, toTime(now));
  const percent = Math.round((travelledMinutes / plannedMinutes) * 100);

  // Never show 100% until the trip is really completed
  return Math.min(Math.max(percent, 0), 99);
}

// Counts for a dashboard: how many trips in each status, and the on-time rate
function summarizeTrips(trips, now = new Date()) {
  const summary = {
    total: trips.length,
    scheduled: 0,
    inTransit: 0,
    delayed: 0,
    completed: 0,
    cancelled: 0,
    completedOnTime: 0,
    // percent of completed trips that were on time.
    // null when nothing is completed yet: "no data" is not the same as "0 % on time"
    // (same rule as the Completed Trips API).
    onTimeRate: null,
  };

  for (const trip of trips) {
    const status = getTripStatus(trip, now);
    if (status === TRIP_STATUS.SCHEDULED) summary.scheduled++;
    if (status === TRIP_STATUS.IN_TRANSIT) summary.inTransit++;
    if (status === TRIP_STATUS.DELAYED) summary.delayed++;
    if (status === TRIP_STATUS.CANCELLED) summary.cancelled++;
    if (status === TRIP_STATUS.COMPLETED) {
      summary.completed++;
      if (isCompletedOnTime(trip)) summary.completedOnTime++;
    }
  }

  if (summary.completed > 0) {
    summary.onTimeRate = Math.round((summary.completedOnTime / summary.completed) * 100);
  }

  return summary;
}

export {
  TRIP_STATUS,
  DELAY_GRACE_MINUTES,
  getDelayMinutes,
  isDelayed,
  getTripStatus,
  isCompletedOnTime,
  getTripProgress,
  summarizeTrips,
};
