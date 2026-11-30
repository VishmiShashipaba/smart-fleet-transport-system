// Tests for tripReportController.js (Oshani - Backend Sprint 2)
// No database needed: a fake repository and a fixed "now" time are used.
// Trips look exactly like documents of the Trip model (date + departureTime + arrivalTime + status).
//
// Run:  npm test      (or)  node --test src/controllers/tripReportController.test.js

import test from "node:test";
import assert from "node:assert";
import { createTripReportController, toTripTimes } from "./tripReportController.js";

// "Now" = 20 Nov 2026, 12:00 Sri Lanka time
const NOW = new Date("2026-11-20T12:00:00+05:30");

// A Trip document like the ones saved by the admin Trip Planning screen
function tripDoc(id, departureTime, arrivalTime, status = "Planned", extra = {}) {
  return { _id: id, date: "2026-11-20", departureTime, arrivalTime, origin: "Colombo", destination: "Kandy", vehicleId: "WP CAB 4821", status, ...extra };
}
const at = (time) => new Date(`2026-11-20T${time}:00+05:30`);

const trips = {
  late60: tripDoc("T1", "09:00", "11:00", "In progress"), // should have arrived 11:00 ΓåÆ 60 min late at 12:00
  lateStart: tripDoc("T2", "11:30", "14:00", "Planned"), // should have left 11:30 ΓåÆ 30 min late start
  onRoad: tripDoc("T3", "10:00", "13:00", "In progress"), // arrives 13:00 ΓåÆ not late
  inGrace: tripDoc("T4", "08:00", "11:50", "In progress"), // 10 min past arrival ΓåÆ inside 15 min grace
  doneOnTime: tripDoc("T5", "06:00", "09:00", "Completed", { updatedAt: at("09:05") }), // 5 min late ΓåÆ on time
  doneLate: tripDoc("T6", "07:00", "10:00", "Completed", { updatedAt: at("10:45") }), // 45 min late ΓåÆ late
};

function fakeRepository({ open = [], completed = [] } = {}) {
  const calls = { open: [], completed: [] };
  return {
    calls,
    async findOpenTrips(now) {
      calls.open.push(now);
      return open;
    },
    async findCompletedTrips(range) {
      calls.completed.push(range);
      return completed;
    },
  };
}

// Calls a handler like Express would and returns what was sent
async function call(handler, query = {}) {
  const result = { status: null, body: null, error: null };
  const res = {
    status(code) {
      result.status = code;
      return this;
    },
    json(body) {
      result.body = body;
      return this;
    },
  };
  await handler({ query }, res, (err) => {
    result.error = err;
  });
  return result;
}

function makeController(data) {
  const repository = fakeRepository(data);
  return { repository, c: createTripReportController({ repository, getNow: () => NOW }) };
}

/* ---------------- Trip model ΓåÆ times ---------------- */

test("model: date + departure/arrival time become Sri Lanka times", () => {
  const t = toTripTimes(tripDoc("X", "09:30", "11:00"));
  assert.strictEqual(t.plannedStart.toISOString(), new Date("2026-11-20T09:30:00+05:30").toISOString());
  assert.strictEqual(t.plannedEnd.toISOString(), new Date("2026-11-20T11:00:00+05:30").toISOString());
  assert.strictEqual(t.actualStart, null);
});

test("model: statuses from the Trip Planning screen are understood", () => {
  assert.ok(toTripTimes(tripDoc("X", "09:00", "10:00", "In progress")).actualStart);
  assert.ok(toTripTimes(tripDoc("X", "09:00", "10:00", "Completed")).actualEnd);
  assert.strictEqual(toTripTimes(tripDoc("X", "09:00", "10:00", "Cancelled")).isCancelled, true);
});

test("model: a Completed trip's finish time is when it was marked Completed (updatedAt)", () => {
  assert.strictEqual(toTripTimes(trips.doneLate).actualEnd.toISOString(), at("10:45").toISOString());
});

/* ---------------- Delayed Trips API ---------------- */

test("delayed: returns only late trips, most late first", async () => {
  const { c } = makeController({ open: [trips.lateStart, trips.onRoad, trips.late60, trips.inGrace] });
  const r = await call(c.listDelayed);

  assert.strictEqual(r.status, 200);
  assert.strictEqual(r.body.success, true);
  assert.deepStrictEqual(r.body.data.map((t) => t.id), ["T1", "T2"]);
  assert.strictEqual(r.body.data[0].delayMinutes, 60);
  assert.strictEqual(r.body.data[1].delayMinutes, 30);
  assert.strictEqual(r.body.data[0].calculatedStatus, "Delayed");
  assert.strictEqual(r.body.data[0].status, "In progress"); // saved status is shown too
  assert.strictEqual(r.body.data[0].route, "Colombo - Kandy");
});

test("delayed: trip inside the 15 minute grace time is not delayed", async () => {
  const { c } = makeController({ open: [trips.inGrace] });
  const r = await call(c.listDelayed);
  assert.strictEqual(r.body.data.length, 0);
  assert.strictEqual(r.body.message, "No delayed trips right now.");
});

test("delayed: count matches the list total", async () => {
  const data = { open: [trips.lateStart, trips.onRoad, trips.late60] };
  const list = await call(makeController(data).c.listDelayed);
  const count = await call(makeController(data).c.countDelayed);
  assert.strictEqual(count.body.data.count, list.body.meta.total);
  assert.strictEqual(count.body.data.count, 2);
  assert.strictEqual(count.body.data.maxDelayMinutes, 60);
});

test("delayed: paging works", async () => {
  const { c } = makeController({ open: [trips.lateStart, trips.late60] });
  const r = await call(c.listDelayed, { page: "2", limit: "1" });
  assert.deepStrictEqual(r.body.data.map((t) => t.id), ["T2"]);
  assert.deepStrictEqual(
    { page: r.body.meta.page, limit: r.body.meta.limit, total: r.body.meta.total, totalPages: r.body.meta.totalPages },
    { page: 2, limit: 1, total: 2, totalPages: 2 }
  );
});

test("delayed: bad limit gives a 400 error", async () => {
  const { c } = makeController();
  const r = await call(c.listDelayed, { limit: "500" });
  assert.strictEqual(r.body, null);
  assert.strictEqual(r.error.statusCode, 400);
});

test("delayed: database error is passed to next()", async () => {
  const c = createTripReportController({
    repository: {
      findOpenTrips: async () => {
        throw new Error("DB down");
      },
    },
    getNow: () => NOW,
  });
  const r = await call(c.listDelayed);
  assert.strictEqual(r.error.message, "DB down");
});

/* ---------------- Completed Trips API ---------------- */

test("completed: lists completed trips with on-time result", async () => {
  const { c } = makeController({ completed: [trips.doneLate, trips.doneOnTime] });
  const r = await call(c.listCompleted);

  assert.strictEqual(r.status, 200);
  assert.strictEqual(r.body.data.length, 2);
  const late = r.body.data.find((t) => t.id === "T6");
  const onTime = r.body.data.find((t) => t.id === "T5");
  assert.strictEqual(late.onTime, false);
  assert.strictEqual(late.delayMinutes, 45);
  assert.strictEqual(onTime.onTime, true);
  assert.strictEqual(onTime.calculatedStatus, "Completed");
  assert.strictEqual(onTime.progressPercent, 100);
});

test("completed: summary counts on time and late", async () => {
  const { c } = makeController({ completed: [trips.doneLate, trips.doneOnTime] });
  const r = await call(c.countCompleted);
  assert.deepStrictEqual(r.body.data, { count: 2, onTime: 1, late: 1, onTimeRatePercent: 50 });
});

test("completed: no trips gives rate null, not 0", async () => {
  const { c } = makeController({ completed: [] });
  const r = await call(c.countCompleted);
  assert.deepStrictEqual(r.body.data, { count: 0, onTime: 0, late: 0, onTimeRatePercent: null });
});

test("completed: default day is today (Sri Lanka)", async () => {
  const { c, repository } = makeController();
  await call(c.listCompleted);
  assert.strictEqual(repository.calls.completed[0].day, "2026-11-20");
});

test("completed: ?date= picks that day", async () => {
  const { c, repository } = makeController();
  await call(c.listCompleted, { date: "2026-11-18" });
  assert.strictEqual(repository.calls.completed[0].day, "2026-11-18");
});

test("completed: bad date gives a 400 error", async () => {
  const { c } = makeController();
  for (const date of ["18-11-2026", "2026-02-30"]) {
    const r = await call(c.listCompleted, { date });
    assert.strictEqual(r.error.statusCode, 400, date);
  }
});
