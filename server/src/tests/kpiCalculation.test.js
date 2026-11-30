// KPI Calculation Testing (Oshani - Backend Sprint 3)
//
// Checks the numbers behind the dashboard KPI cards:
//   - Delayed Trips    (count, maxDelayMinutes)
//   - Completed Trips  (count, onTime, late, onTimeRatePercent)
//   - Trip summary     (utils/tripStatus.js summarizeTrips)
//
// Trips are written exactly like Trip model documents
// (date + departureTime + arrivalTime + status), as the admin Trip Planning screen saves them.
// No database needed: a fake repository and a fixed "now" time are used.
//
// Run:  npm test

import test from "node:test";
import assert from "node:assert";
import { createTripReportController, readDayRange, toTripTimes } from "../controllers/tripReportController.js";
import { summarizeTrips, DELAY_GRACE_MINUTES } from "../utils/tripStatus.js";

const DAY = "2026-11-20";
const LK = (time, day = DAY) => new Date(`${day}T${time}:00+05:30`); // Sri Lanka time
const NOW = LK("12:00");

// Builds a Trip document. Times are "HH:MM" on 20 Nov 2026.
let nextId = 1;
function trip({ start, end, status = "Planned", finishedAt, date = DAY } = {}) {
  const doc = { _id: `T${nextId++}`, date, departureTime: start, arrivalTime: end, status };
  if (finishedAt) doc.updatedAt = LK(finishedAt, date);
  return doc;
}

function controller({ open = [], completed = [], now = NOW } = {}) {
  const calls = { completed: [] };
  const repository = {
    findOpenTrips: async () => open,
    findCompletedTrips: async (range) => {
      calls.completed.push(range);
      return completed;
    },
  };
  return { calls, c: createTripReportController({ repository, getNow: () => now }) };
}

// Calls a handler like Express would and returns what was sent
async function call(handler, query = {}) {
  const out = { status: null, body: null, error: null };
  const res = {
    status(code) {
      out.status = code;
      return this;
    },
    json(body) {
      out.body = body;
      return this;
    },
  };
  await handler({ query }, res, (err) => {
    out.error = err;
  });
  return out;
}

/* ===================== KPI-D: Delayed Trips ===================== */

test("KPI-D01 grace time edge: exactly 15 min late is NOT delayed, 16 min late IS delayed", async () => {
  const exactly15 = trip({ start: "09:00", end: "11:45", status: "In progress" });
  const late16 = trip({ start: "09:00", end: "11:44", status: "In progress" });
  const r = await call(controller({ open: [exactly15, late16] }).c.countDelayed);
  assert.strictEqual(DELAY_GRACE_MINUTES, 15);
  assert.strictEqual(r.body.data.count, 1);
  assert.strictEqual(r.body.data.maxDelayMinutes, 16);
});

test("KPI-D02 late start (still Planned 30 min after departure time) counts as delayed", async () => {
  const r = await call(controller({ open: [trip({ start: "11:30", end: "15:00" })] }).c.countDelayed);
  assert.strictEqual(r.body.data.count, 1);
  assert.strictEqual(r.body.data.maxDelayMinutes, 30);
});

test("KPI-D03 cancelled trip is never counted as delayed", async () => {
  const r = await call(controller({ open: [trip({ start: "08:00", end: "09:00", status: "Cancelled" })] }).c.countDelayed);
  assert.strictEqual(r.body.data.count, 0);
});

test("KPI-D04 no trips ΓåÆ count 0 and maxDelayMinutes 0", async () => {
  const r = await call(controller().c.countDelayed);
  assert.deepStrictEqual(r.body.data, { count: 0, maxDelayMinutes: 0 });
});

test("KPI-D05 KPI card count equals list total, even across many pages", async () => {
  const open = Array.from({ length: 45 }, (_, i) =>
    trip({ start: "08:00", end: `10:${String(i).padStart(2, "0")}`, status: "In progress" })
  );
  const list = await call(controller({ open }).c.listDelayed, { limit: "20", page: "3" });
  const count = await call(controller({ open }).c.countDelayed);
  assert.strictEqual(list.body.meta.total, 45);
  assert.strictEqual(list.body.data.length, 5); // page 3 of 20+20+5
  assert.strictEqual(count.body.data.count, list.body.meta.total);
});

test("KPI-D06 maxDelayMinutes is the biggest delay, not the first trip's", async () => {
  const open = [
    trip({ start: "10:00", end: "11:00", status: "In progress" }), // 60
    trip({ start: "08:00", end: "09:00", status: "In progress" }), // 180
    trip({ start: "11:00", end: "11:30", status: "In progress" }), // 30
  ];
  const r = await call(controller({ open }).c.countDelayed);
  assert.strictEqual(r.body.data.maxDelayMinutes, 180);
});

test("KPI-D07 one broken trip record (missing times) does not break the KPI", async () => {
  const broken = { _id: "BAD", date: DAY, status: "In progress" }; // no departure / arrival time
  const good = trip({ start: "09:00", end: "10:00", status: "In progress" });
  const r = await call(controller({ open: [broken, good] }).c.countDelayed);
  assert.strictEqual(r.error, null, "API must not fail because of one bad record");
  assert.strictEqual(r.body.data.count, 1);
  assert.strictEqual(r.body.meta.skippedInvalidTrips, 1);
});

test("KPI-D08 a trip from yesterday that was never finished is still delayed today", async () => {
  const r = await call(controller({ open: [trip({ start: "15:00", end: "17:00", status: "In progress", date: "2026-11-19" })] }).c.countDelayed);
  assert.strictEqual(r.body.data.count, 1);
  assert.strictEqual(r.body.data.maxDelayMinutes, 19 * 60); // 17:00 yesterday ΓåÆ 12:00 today
});

test("KPI-D09 status spelling from other screens ('In Progress', 'in transit') is understood", async () => {
  const open = [
    trip({ start: "08:00", end: "09:00", status: "In Progress" }),
    trip({ start: "08:00", end: "09:00", status: "in transit" }),
  ];
  const r = await call(controller({ open }).c.countDelayed);
  assert.strictEqual(r.body.data.count, 2);
});

/* ===================== KPI-C: Completed Trips ===================== */

test("KPI-C01 on-time rate rounds correctly (2 of 3 on time ΓåÆ 67 %)", async () => {
  const completed = [
    trip({ start: "06:00", end: "08:00", status: "Completed", finishedAt: "08:00" }),
    trip({ start: "06:00", end: "08:00", status: "Completed", finishedAt: "08:10" }),
    trip({ start: "06:00", end: "08:00", status: "Completed", finishedAt: "09:00" }),
  ];
  const r = await call(controller({ completed }).c.countCompleted);
  assert.deepStrictEqual(r.body.data, { count: 3, onTime: 2, late: 1, onTimeRatePercent: 67 });
});

test("KPI-C02 grace time edge: finished 15 min late is on time, 16 min late is late", async () => {
  const completed = [
    trip({ start: "06:00", end: "08:00", status: "Completed", finishedAt: "08:15" }),
    trip({ start: "06:00", end: "08:00", status: "Completed", finishedAt: "08:16" }),
  ];
  const r = await call(controller({ completed }).c.countCompleted);
  assert.strictEqual(r.body.data.onTime, 1);
  assert.strictEqual(r.body.data.late, 1);
});

test("KPI-C03 finishing early counts as on time", async () => {
  const completed = [trip({ start: "06:00", end: "08:00", status: "Completed", finishedAt: "07:30" })];
  const r = await call(controller({ completed }).c.countCompleted);
  assert.strictEqual(r.body.data.onTimeRatePercent, 100);
});

test("KPI-C04 onTime + late always equals count", async () => {
  const completed = Array.from({ length: 7 }, (_, i) =>
    trip({ start: "06:00", end: "08:00", status: "Completed", finishedAt: `08:${String(i * 8).padStart(2, "0")}` })
  );
  const r = await call(controller({ completed }).c.countCompleted);
  const { count, onTime, late } = r.body.data;
  assert.strictEqual(onTime + late, count);
});

test("KPI-C05 no completed trips ΓåÆ rate is null (not 0 %)", async () => {
  const r = await call(controller().c.countCompleted);
  assert.strictEqual(r.body.data.onTimeRatePercent, null);
});

test("KPI-C06 one broken completed record does not break the KPI", async () => {
  const broken = { _id: "BAD", date: "20/11/2026", departureTime: "06:00", arrivalTime: "08:00", status: "Completed" };
  const good = trip({ start: "06:00", end: "08:00", status: "Completed", finishedAt: "08:00" });
  const r = await call(controller({ completed: [broken, good] }).c.countCompleted);
  assert.strictEqual(r.error, null, "API must not fail because of one bad record");
  assert.strictEqual(r.body.data.count, 1);
  assert.strictEqual(r.body.meta.skippedInvalidTrips, 1);
});

/* ===================== KPI-T: "Today" and dates (Sri Lanka time) ===================== */

test("KPI-T01 'today' is the Sri Lanka day, even just after midnight", () => {
  // 00:30 on 21 Nov in Sri Lanka is still 20 Nov in UTC.
  const { day, from, to } = readDayRange({}, LK("00:30", "2026-11-21"));
  assert.strictEqual(day, "2026-11-21");
  assert.strictEqual(from.toISOString(), LK("00:00", "2026-11-21").toISOString());
  assert.strictEqual(to.toISOString(), new Date("2026-11-21T23:59:59.999+05:30").toISOString());
});

test("KPI-T02 ?date= gives that day", () => {
  const { day, from } = readDayRange({ date: "2026-11-18" }, NOW);
  assert.strictEqual(day, "2026-11-18");
  assert.strictEqual(from.toISOString(), LK("00:00", "2026-11-18").toISOString());
});

test("KPI-T03 the completed KPI asks the database for the Sri Lanka 'today'", async () => {
  const { c, calls } = controller({ now: LK("01:00", "2026-11-21") });
  await call(c.countCompleted);
  assert.strictEqual(calls.completed[0].day, "2026-11-21");
});

test("KPI-T04 trip times are read as Sri Lanka time, whatever the server time zone", () => {
  const t = toTripTimes(trip({ start: "09:00", end: "11:00" }));
  assert.strictEqual(t.plannedStart.toISOString(), "2026-11-20T03:30:00.000Z");
});

/* ===================== KPI-V: bad input ===================== */

test("KPI-V01 the same query option sent twice gives 400, not a server crash", async () => {
  const r = await call(controller().c.countCompleted, { date: ["2026-11-18", "2026-11-19"] });
  assert.strictEqual(r.error?.statusCode, 400);
});

test("KPI-V02 non-number paging values give 400", async () => {
  for (const q of [{ page: "abc" }, { limit: "0" }, { limit: "2.5" }, { page: ["1", "2"] }]) {
    const r = await call(controller().c.listDelayed, q);
    assert.strictEqual(r.error?.statusCode, 400, JSON.stringify(q));
  }
});

/* ===================== KPI-S: Sprint 1 summary ===================== */

test("KPI-S01 summary on-time rate is null when nothing is completed (same as the API)", () => {
  const s = summarizeTrips([toTripTimes(trip({ start: "13:00", end: "15:00" }))], NOW);
  assert.strictEqual(s.completed, 0);
  assert.strictEqual(s.onTimeRate, null);
});

test("KPI-S02 summary status counts add up to the total", () => {
  const docs = [
    trip({ start: "13:00", end: "15:00" }), // scheduled
    trip({ start: "10:00", end: "13:00", status: "In progress" }), // in transit
    trip({ start: "08:00", end: "10:00", status: "In progress" }), // delayed
    trip({ start: "06:00", end: "08:00", status: "Completed", finishedAt: "08:00" }), // completed
    trip({ start: "06:00", end: "08:00", status: "Cancelled" }), // cancelled
  ];
  const s = summarizeTrips(docs.map(toTripTimes), NOW);
  assert.strictEqual(s.scheduled + s.inTransit + s.delayed + s.completed + s.cancelled, s.total);
  assert.deepStrictEqual([s.scheduled, s.inTransit, s.delayed, s.completed, s.cancelled], [1, 1, 1, 1, 1]);
});

test("KPI-S03 delayed count in the summary matches the Delayed Trips API", async () => {
  const docs = [
    trip({ start: "08:00", end: "10:00", status: "In progress" }),
    trip({ start: "11:30", end: "14:00" }),
    trip({ start: "10:00", end: "13:00", status: "In progress" }),
  ];
  const api = await call(controller({ open: docs }).c.countDelayed);
  assert.strictEqual(summarizeTrips(docs.map(toTripTimes), NOW).delayed, api.body.data.count);
});
