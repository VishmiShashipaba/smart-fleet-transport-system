// Tests for tripReportController.js (Oshani - Backend Sprint 2)
// No database needed: a fake repository and a fixed "now" time are used.
// Run from the project folder with:
//   node --test server/src/controllers/tripReportController.test.js

const test = require("node:test");
const assert = require("node:assert");
const { createTripReportController } = require("./tripReportController");

const NOW = new Date("2026-11-20T12:00:00");

// Sample trips (Colombo → Kandy style times)
const trips = {
  // started 09:00, should arrive 11:00, still on the road at 12:00 → 60 min late
  late60: { _id: "T1", plannedStart: "2026-11-20T09:00:00", plannedEnd: "2026-11-20T11:00:00", actualStart: "2026-11-20T09:00:00" },
  // should have started 11:30, not started at 12:00 → 30 min late start
  lateStart: { _id: "T2", plannedStart: "2026-11-20T11:30:00", plannedEnd: "2026-11-20T14:00:00" },
  // on the road, should arrive 13:00 → not late
  onRoad: { _id: "T3", plannedStart: "2026-11-20T10:00:00", plannedEnd: "2026-11-20T13:00:00", actualStart: "2026-11-20T10:00:00" },
  // 10 min past ETA → inside the 15 min grace time → not delayed
  inGrace: { _id: "T4", plannedStart: "2026-11-20T08:00:00", plannedEnd: "2026-11-20T11:50:00", actualStart: "2026-11-20T08:00:00" },
  // finished today, 5 min late → on time
  doneOnTime: { _id: "T5", plannedStart: "2026-11-20T06:00:00", plannedEnd: "2026-11-20T09:00:00", actualStart: "2026-11-20T06:00:00", actualEnd: "2026-11-20T09:05:00" },
  // finished today, 45 min late → late
  doneLate: { _id: "T6", plannedStart: "2026-11-20T07:00:00", plannedEnd: "2026-11-20T10:00:00", actualStart: "2026-11-20T07:00:00", actualEnd: "2026-11-20T10:45:00" },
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
  const req = { query };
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
  await handler(req, res, (err) => {
    result.error = err;
  });
  return result;
}

function makeController(data) {
  const repository = fakeRepository(data);
  return { repository, c: createTripReportController({ repository, getNow: () => NOW }) };
}

/* ---------------- Delayed Trips API ---------------- */

test("delayed: returns only late trips, most late first", async () => {
  const { c } = makeController({ open: [trips.lateStart, trips.onRoad, trips.late60, trips.inGrace] });
  const r = await call(c.listDelayed);

  assert.strictEqual(r.status, 200);
  assert.strictEqual(r.body.success, true);
  assert.deepStrictEqual(r.body.data.map((t) => t.id), ["T1", "T2"]);
  assert.strictEqual(r.body.data[0].delayMinutes, 60);
  assert.strictEqual(r.body.data[1].delayMinutes, 30);
  assert.strictEqual(r.body.data[0].status, "Delayed");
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
  assert.strictEqual(onTime.status, "Completed");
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

test("completed: default range is today 00:00 – 23:59", async () => {
  const { c, repository } = makeController();
  await call(c.listCompleted);
  const { from, to } = repository.calls.completed[0];
  assert.strictEqual(from.getTime(), new Date("2026-11-20T00:00:00").getTime());
  assert.strictEqual(to.getTime(), new Date("2026-11-20T23:59:59.999").getTime());
});

test("completed: ?date= picks that day", async () => {
  const { c, repository } = makeController();
  await call(c.listCompleted, { date: "2026-11-18" });
  const { from } = repository.calls.completed[0];
  assert.strictEqual(from.getTime(), new Date("2026-11-18T00:00:00").getTime());
});

test("completed: bad date gives a 400 error", async () => {
  const { c } = makeController();
  for (const date of ["18-11-2026", "2026-02-30"]) {
    const r = await call(c.listCompleted, { date });
    assert.strictEqual(r.error.statusCode, 400, date);
  }
});
