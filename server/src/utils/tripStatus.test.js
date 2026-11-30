// Tests for tripStatus.js (Oshani - Backend Sprint 1)
// Run from the project folder with:  node --test server/src/utils/tripStatus.test.js

const test = require("node:test");
const assert = require("node:assert");
const {
  TRIP_STATUS,
  getDelayMinutes,
  isDelayed,
  getTripStatus,
  isCompletedOnTime,
  getTripProgress,
  summarizeTrips,
} = require("./tripStatus");

// A sample trip: Colombo -> Kandy, 08:30 to 11:30 (3 hours)
function makeTrip(extra = {}) {
  return {
    plannedStart: "2026-11-18T08:30:00",
    plannedEnd: "2026-11-18T11:30:00",
    ...extra,
  };
}

// --- Trip status ---

test("trip that has not started and is not late is Scheduled", () => {
  const trip = makeTrip();
  assert.strictEqual(getTripStatus(trip, "2026-11-18T08:00:00"), TRIP_STATUS.SCHEDULED);
});

test("a small late start (within 15 minutes) is still Scheduled", () => {
  const trip = makeTrip();
  assert.strictEqual(getTripStatus(trip, "2026-11-18T08:40:00"), TRIP_STATUS.SCHEDULED);
});

test("trip that should have started 30 minutes ago is Delayed", () => {
  const trip = makeTrip();
  assert.strictEqual(getTripStatus(trip, "2026-11-18T09:00:00"), TRIP_STATUS.DELAYED);
});

test("trip on the road before the ETA is In transit", () => {
  const trip = makeTrip({ actualStart: "2026-11-18T08:35:00" });
  assert.strictEqual(getTripStatus(trip, "2026-11-18T10:00:00"), TRIP_STATUS.IN_TRANSIT);
});

test("trip still on the road 40 minutes after the ETA is Delayed", () => {
  const trip = makeTrip({ actualStart: "2026-11-18T08:35:00" });
  assert.strictEqual(getTripStatus(trip, "2026-11-18T12:10:00"), TRIP_STATUS.DELAYED);
});

test("trip with an arrival time is Completed", () => {
  const trip = makeTrip({ actualStart: "2026-11-18T08:35:00", actualEnd: "2026-11-18T11:20:00" });
  assert.strictEqual(getTripStatus(trip, "2026-11-18T12:00:00"), TRIP_STATUS.COMPLETED);
});

test("cancelled trip is Cancelled", () => {
  const trip = makeTrip({ isCancelled: true });
  assert.strictEqual(getTripStatus(trip, "2026-11-18T12:00:00"), TRIP_STATUS.CANCELLED);
});

// --- Delay calculation ---

test("delay is 0 when the trip is on time", () => {
  const trip = makeTrip({ actualStart: "2026-11-18T08:30:00" });
  assert.strictEqual(getDelayMinutes(trip, "2026-11-18T10:00:00"), 0);
});

test("delay counts minutes after the ETA while on the road", () => {
  const trip = makeTrip({ actualStart: "2026-11-18T08:30:00" });
  assert.strictEqual(getDelayMinutes(trip, "2026-11-18T12:05:00"), 35);
});

test("delay of a completed trip is how late it arrived", () => {
  const trip = makeTrip({ actualStart: "2026-11-18T08:30:00", actualEnd: "2026-11-18T12:00:00" });
  assert.strictEqual(getDelayMinutes(trip), 30);
  assert.strictEqual(isDelayed(trip), true);
});

// --- Completed on time ---

test("completed trip that arrived early is on time", () => {
  const trip = makeTrip({ actualStart: "2026-11-18T08:30:00", actualEnd: "2026-11-18T11:10:00" });
  assert.strictEqual(isCompletedOnTime(trip), true);
});

test("completed trip that arrived 20 minutes late is not on time", () => {
  const trip = makeTrip({ actualStart: "2026-11-18T08:30:00", actualEnd: "2026-11-18T11:50:00" });
  assert.strictEqual(isCompletedOnTime(trip), false);
});

test("on-time check gives null for a trip that is not completed", () => {
  assert.strictEqual(isCompletedOnTime(makeTrip()), null);
});

// --- Progress ---

test("progress is half way after half of the planned time", () => {
  const trip = makeTrip({ actualStart: "2026-11-18T08:30:00" });
  assert.strictEqual(getTripProgress(trip, "2026-11-18T10:00:00"), 50);
});

test("progress stays below 100 until the trip is completed", () => {
  const trip = makeTrip({ actualStart: "2026-11-18T08:30:00" });
  assert.strictEqual(getTripProgress(trip, "2026-11-18T13:00:00"), 99);
  const done = makeTrip({ actualStart: "2026-11-18T08:30:00", actualEnd: "2026-11-18T11:30:00" });
  assert.strictEqual(getTripProgress(done), 100);
});

// --- Summary for the dashboard ---

test("summary counts trips by status and gives the on-time rate", () => {
  const now = "2026-11-18T12:10:00";
  const trips = [
    makeTrip({ plannedStart: "2026-11-18T15:00:00", plannedEnd: "2026-11-18T17:00:00" }), // scheduled
    makeTrip({ actualStart: "2026-11-18T11:00:00", plannedEnd: "2026-11-18T13:00:00" }), // in transit
    makeTrip({ actualStart: "2026-11-18T08:30:00" }), // delayed (40 min after ETA)
    makeTrip({ actualStart: "2026-11-18T08:30:00", actualEnd: "2026-11-18T11:25:00" }), // completed on time
    makeTrip({ actualStart: "2026-11-18T08:30:00", actualEnd: "2026-11-18T12:00:00" }), // completed late
    makeTrip({ isCancelled: true }), // cancelled
  ];

  const summary = summarizeTrips(trips, now);
  assert.deepStrictEqual(summary, {
    total: 6,
    scheduled: 1,
    inTransit: 1,
    delayed: 1,
    completed: 2,
    cancelled: 1,
    completedOnTime: 1,
    onTimeRate: 50,
  });
});

// --- Wrong input ---

test("a trip without planned times gives a clear error", () => {
  assert.throws(() => getTripStatus({}), /plannedStart and plannedEnd/);
});

test("a planned end before the planned start gives an error", () => {
  const trip = makeTrip({ plannedEnd: "2026-11-18T07:00:00" });
  assert.throws(() => getTripStatus(trip), /cannot be before/);
});
