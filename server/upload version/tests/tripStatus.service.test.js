/**
 * Unit tests - Trip Status Service
 * Owner: Oshani  |  Backend Sprint 1 (written with the logic) + Sprint 3 (extra edge cases)
 *
 * These tests do not need a database: the service only works with the values we give it.
 * Run: npm test
 */
import { test, describe } from "node:test";
import assert from "node:assert/strict";
import {
  assertStatusChange,
  calculateCompletedTrip,
  calculateDelay,
  calculateProgress,
  canChangeStatus,
  determineBookingStatus,
  determineTripStatus,
  getDelaySeverity,
  getNextStop,
  isTripDelayed,
  summariseCompletedTrips,
  summariseDelayedTrips,
} from "../src/services/tripStatus.service.js";

/* ---------- test data ---------- */

const STORES = new Map([
  ["STR-01", { location: { lat: 6.9271, lng: 79.8612 } }], // Colombo
  ["STR-02", { location: { lat: 7.2906, lng: 80.6337 } }], // Kandy
]);

const at = (hhmm) => new Date(`2026-11-20T${hhmm}:00`);

/** A Colombo → Kandy trip: left Colombo, next stop Kandy planned for 11:30. */
function runningTrip() {
  return {
    status: "IN_PROGRESS",
    plannedStart: at("08:00"),
    plannedEnd: at("12:00"),
    actualStart: at("08:00"),
    stops: [
      { sequence: 1, store: "STR-01", status: "COMPLETED", pickups: ["BK-1"], dropoffs: [], plannedArrival: at("08:00"), actualArrival: at("08:00") },
      { sequence: 2, store: "STR-02", status: "PENDING", pickups: [], dropoffs: ["BK-1"], plannedArrival: at("11:30") },
    ],
  };
}

/* ---------- 1. status logic ---------- */

describe("Trip status logic", () => {
  test("allowed and blocked status changes", () => {
    assert.equal(canChangeStatus("PLANNED", "IN_PROGRESS"), true);
    assert.equal(canChangeStatus("PLANNED", "CANCELLED"), true);
    assert.equal(canChangeStatus("IN_PROGRESS", "COMPLETED"), true);
    assert.equal(canChangeStatus("IN_PROGRESS", "CANCELLED"), false); // goods are already on the vehicle
    assert.equal(canChangeStatus("COMPLETED", "IN_PROGRESS"), false);
    assert.equal(canChangeStatus("CANCELLED", "PLANNED"), false);
  });

  test("assertStatusChange throws a 409 error for a blocked change", () => {
    assert.throws(() => assertStatusChange("COMPLETED", "PLANNED"), (err) => err.statusCode === 409);
    assert.doesNotThrow(() => assertStatusChange("PLANNED", "IN_PROGRESS"));
  });

  test("trip is COMPLETED only when every stop is completed or skipped", () => {
    const trip = runningTrip();
    assert.equal(determineTripStatus(trip), "IN_PROGRESS");
    trip.stops[1].status = "ARRIVED";
    assert.equal(determineTripStatus(trip), "IN_PROGRESS");
    trip.stops[1].status = "SKIPPED";
    assert.equal(determineTripStatus(trip), "COMPLETED");
  });

  test("final statuses never change back", () => {
    const trip = { ...runningTrip(), status: "CANCELLED" };
    assert.equal(determineTripStatus(trip), "CANCELLED");
  });

  test("a trip with no progress stays PLANNED; first stop progress makes it IN_PROGRESS", () => {
    const trip = runningTrip();
    trip.status = "PLANNED";
    trip.actualStart = null;
    trip.stops.forEach((s) => (s.status = "PENDING"));
    assert.equal(determineTripStatus(trip), "PLANNED");
    trip.stops[0].status = "ARRIVED";
    assert.equal(determineTripStatus(trip), "IN_PROGRESS");
  });

  test("status always follows an allowed change (PLANNED never jumps to COMPLETED)", () => {
    const trip = { status: "PLANNED", stops: [{ status: "SKIPPED" }, { status: "SKIPPED" }] };
    const first = determineTripStatus(trip);
    assert.equal(first, "IN_PROGRESS");
    assert.equal(canChangeStatus("PLANNED", first), true);
    trip.status = first;
    const second = determineTripStatus(trip);
    assert.equal(second, "COMPLETED");
    assert.equal(canChangeStatus(first, second), true);
  });

  test("a trip without stops is never marked COMPLETED", () => {
    assert.equal(determineTripStatus({ status: "PLANNED", stops: [] }), "PLANNED");
  });

  test("next stop, progress and booking status follow the stops", () => {
    const trip = runningTrip();
    assert.equal(getNextStop(trip).sequence, 2);
    assert.equal(calculateProgress(trip), 50);
    assert.equal(determineBookingStatus("BK-1", trip), "IN_TRANSIT");
    trip.stops[1].status = "COMPLETED";
    assert.equal(getNextStop(trip), null);
    assert.equal(calculateProgress(trip), 100);
    assert.equal(determineBookingStatus("BK-1", trip), "DELIVERED");
  });
});

/* ---------- 2. delayed trip calculation ---------- */

describe("Delayed trip calculation", () => {
  test("in progress: GPS far from the next stop → delayed (SEVERE)", () => {
    // 11:20 and the vehicle is still in Colombo: about 3 hours of driving left
    const now = at("11:20");
    const result = calculateDelay(runningTrip(), {
      storeLocations: STORES,
      vehicleLocation: { lat: 6.9271, lng: 79.8612, speedKmh: 0, recordedAt: now },
      now,
    });
    assert.equal(result.basedOn, "GPS");
    assert.equal(result.isDelayed, true);
    assert.equal(result.severity, "SEVERE");
    assert.ok(result.delayMinutes > 150 && result.delayMinutes < 200, `got ${result.delayMinutes}`);
  });

  test("in progress: GPS close to the next stop → on time", () => {
    const now = at("11:20");
    const result = calculateDelay(runningTrip(), {
      storeLocations: STORES,
      vehicleLocation: { lat: 7.28, lng: 80.6, speedKmh: 40, recordedAt: now },
      now,
    });
    assert.equal(result.isDelayed, false);
    assert.equal(result.delayMinutes, 0);
  });

  test("old GPS point is not treated as 'the vehicle is here now'", () => {
    // GPS from 10:00 near Kandy. At 11:20 the vehicle has had time to arrive,
    // so the prediction must not add the full drive time again from 11:20.
    const now = at("11:20");
    const result = calculateDelay(runningTrip(), {
      storeLocations: STORES,
      vehicleLocation: { lat: 7.1, lng: 80.3, speedKmh: 40, recordedAt: at("10:00") },
      now,
    });
    assert.equal(result.isDelayed, false);
  });

  test("in progress without GPS: on schedule until the planned time passes", () => {
    const before = calculateDelay(runningTrip(), { now: at("11:00") });
    assert.equal(before.basedOn, "SCHEDULE");
    assert.equal(before.delayMinutes, 0);
    const after = calculateDelay(runningTrip(), { now: at("11:55") });
    assert.equal(after.delayMinutes, 25);
    assert.equal(after.isDelayed, true);
  });

  test("vehicle already at the stop: delay = actual arrival − planned arrival", () => {
    const trip = runningTrip();
    trip.stops[1].status = "ARRIVED";
    trip.stops[1].actualArrival = at("11:45");
    const result = calculateDelay(trip, { now: at("12:30") });
    assert.equal(result.basedOn, "ACTUAL_ARRIVAL");
    assert.equal(result.delayMinutes, 15);
  });

  test("planned trip that has not started: late from its planned start", () => {
    const trip = { ...runningTrip(), status: "PLANNED", actualStart: null };
    assert.equal(calculateDelay(trip, { now: at("07:50") }).delayMinutes, 0); // before start time
    const late = calculateDelay(trip, { now: at("08:25") });
    assert.equal(late.basedOn, "LATE_START");
    assert.equal(late.delayMinutes, 25);
    assert.equal(late.isDelayed, true);
  });

  test("cancelled trips are never delayed", () => {
    const trip = { ...runningTrip(), status: "CANCELLED" };
    assert.equal(calculateDelay(trip, { now: at("23:00") }).delayMinutes, 0);
    assert.equal(isTripDelayed(trip, { now: at("23:00") }), false);
  });

  test("grace period boundary: exactly 10 min = on time, 11 min = delayed", () => {
    assert.equal(calculateDelay(runningTrip(), { now: at("11:40") }).isDelayed, false);
    assert.equal(calculateDelay(runningTrip(), { now: at("11:41") }).isDelayed, true);
  });

  test("custom grace minutes are respected", () => {
    const r = calculateDelay(runningTrip(), { now: at("11:40"), graceMinutes: 5 });
    assert.equal(r.isDelayed, true);
  });

  test("severity levels", () => {
    assert.equal(getDelaySeverity(0), "NONE");
    assert.equal(getDelaySeverity(10), "NONE");
    assert.equal(getDelaySeverity(11), "MINOR");
    assert.equal(getDelaySeverity(30), "MINOR");
    assert.equal(getDelaySeverity(31), "MODERATE");
    assert.equal(getDelaySeverity(60), "MODERATE");
    assert.equal(getDelaySeverity(61), "SEVERE");
  });

  test("populated stops (store objects with location) also work", () => {
    const trip = runningTrip();
    trip.stops[1].store = { _id: "STR-02", location: STORES.get("STR-02").location };
    const r = calculateDelay(trip, { vehicleLocation: { lat: 6.9271, lng: 79.8612, recordedAt: at("11:20") }, now: at("11:20") });
    assert.equal(r.basedOn, "GPS");
    assert.equal(r.isDelayed, true);
  });
});

/* ---------- 3. completed trip calculation ---------- */

describe("Completed trip calculation", () => {
  const completed = (actualEnd) => ({
    ...runningTrip(),
    status: "COMPLETED",
    actualStart: at("08:05"),
    actualEnd,
    stops: [
      { sequence: 1, status: "COMPLETED", plannedArrival: at("08:00"), actualArrival: at("08:05") },
      { sequence: 2, status: "COMPLETED", plannedArrival: at("11:30"), actualArrival: at("12:10") },
    ],
  });

  test("late finish: durations, delay, late stops", () => {
    const r = calculateCompletedTrip(completed(at("12:45")));
    assert.equal(r.plannedDurationMinutes, 240);
    assert.equal(r.actualDurationMinutes, 280);
    assert.equal(r.startDelayMinutes, 5);
    assert.equal(r.delayMinutes, 45);
    assert.equal(r.finishedOnTime, false);
    assert.equal(r.severity, "MODERATE");
    assert.equal(r.lateStops, 1); // stop 2 arrived 40 min late; stop 1 only 5 min
    assert.equal(r.completedStops, 2);
  });

  test("early finish counts as 0 delay and on time", () => {
    const r = calculateCompletedTrip(completed(at("11:50")));
    assert.equal(r.delayMinutes, 0);
    assert.equal(r.finishedOnTime, true);
  });

  test("returns null for a trip that is not completed", () => {
    assert.equal(calculateCompletedTrip(runningTrip()), null);
  });

  test("missing actual start does not crash", () => {
    const trip = completed(at("12:00"));
    trip.actualStart = null;
    const r = calculateCompletedTrip(trip);
    assert.equal(r.actualDurationMinutes, null);
    assert.equal(r.startDelayMinutes, 0);
  });
});

/* ---------- 4. KPI summaries ---------- */

describe("KPI summaries", () => {
  test("completed summary: on-time rate and average delay of late trips", () => {
    const s = summariseCompletedTrips([
      { delayMinutes: 0, finishedOnTime: true, skippedStops: 0 },
      { delayMinutes: 5, finishedOnTime: true, skippedStops: 0 },
      { delayMinutes: 40, finishedOnTime: false, skippedStops: 1 },
      { delayMinutes: 20, finishedOnTime: false, skippedStops: 0 },
    ]);
    assert.deepEqual(s, { total: 4, onTime: 2, late: 2, onTimeRatePercent: 50, averageDelayMinutes: 30, maxDelayMinutes: 40, skippedStops: 1 });
  });

  test("completed summary with no trips: rate is null (no data), not 0%", () => {
    const s = summariseCompletedTrips([]);
    assert.equal(s.total, 0);
    assert.equal(s.onTimeRatePercent, null);
    assert.equal(s.averageDelayMinutes, 0);
  });

  test("delayed summary ignores trips that are not delayed and groups by severity", () => {
    const s = summariseDelayedTrips([
      { isDelayed: true, delayMinutes: 15, severity: "MINOR" },
      { isDelayed: true, delayMinutes: 45, severity: "MODERATE" },
      { isDelayed: true, delayMinutes: 90, severity: "SEVERE" },
      { isDelayed: false, delayMinutes: 5, severity: "NONE" },
    ]);
    assert.equal(s.total, 3);
    assert.equal(s.averageDelayMinutes, 50);
    assert.equal(s.maxDelayMinutes, 90);
    assert.deepEqual(s.bySeverity, { MINOR: 1, MODERATE: 1, SEVERE: 1 });
  });
});

/* ---------- Sprint 3 regression tests (bugs found during KPI testing) ---------- */

describe("Regression: BUG-02 / BUG-03", () => {
  test("completed result ignores a stale stored delayMinutes value", () => {
    // The trip was "on time" while driving (stored delayMinutes 0) but finished 45 min late
    const trip = { ...runningTrip(), status: "COMPLETED", delayMinutes: 0, isDelayed: false, actualEnd: at("12:45") };
    trip.stops.forEach((s) => (s.status = "COMPLETED"));
    const r = calculateCompletedTrip(trip);
    assert.equal(r.delayMinutes, 45);
    assert.equal(r.finishedOnTime, false);
  });
});
