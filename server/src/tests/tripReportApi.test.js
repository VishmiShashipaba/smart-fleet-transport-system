// API tests for the Delayed / Completed Trips endpoints (Oshani - Backend Sprint 2)
//
// Runs the REAL Express app (app.js, routes/index.js, the global error handler)
// over HTTP. Only Trip.find is replaced with sample data, so no MongoDB is needed.
//
// Run:  npm test

import test, { before, after, beforeEach } from "node:test";
import assert from "node:assert";
import app from "../app.js";
import Trip from "../models/Trip.js";

const realFind = Trip.find;
let server;
let baseUrl;
let savedTrips = [];
let lastFilter = null;

// Very small stand-in for Trip.find(filter).sort(...).lean()
function fakeFind(filter) {
  lastFilter = filter;
  const matches = savedTrips.filter((t) => {
    const status = String(t.status).toLowerCase();
    if (filter.status instanceof RegExp) return filter.status.test(t.status) && (!filter.date || t.date === filter.date);
    const open = status === "planned" || status === "in progress";
    return open && t.date <= filter.date.$lte;
  });
  const query = { sort: () => query, lean: async () => matches };
  return query;
}

// Today in Sri Lanka, and a time "minutes" from now as HH:MM (Sri Lanka)
const lkNow = () => new Date(Date.now() + 330 * 60000);
const today = () => lkNow().toISOString().slice(0, 10);
const hhmm = (minutesFromNow) => new Date(lkNow().getTime() + minutesFromNow * 60000).toISOString().slice(11, 16);

before(async () => {
  Trip.find = fakeFind;
  await new Promise((resolve) => {
    server = app.listen(0, () => {
      baseUrl = `http://127.0.0.1:${server.address().port}/api`;
      resolve();
    });
  });
});

after(() => {
  Trip.find = realFind;
  server.close();
});

beforeEach(() => {
  savedTrips = [];
  lastFilter = null;
});

const get = async (path) => {
  const res = await fetch(baseUrl + path);
  return { status: res.status, body: await res.json() };
};

test("API GET /trips/delayed returns a delayed trip through the real app", async () => {
  // Skip near midnight, when "an hour ago" would be yesterday
  const mins = lkNow().getUTCHours() * 60 + lkNow().getUTCMinutes();
  if (mins < 180) return;
  savedTrips = [
    { _id: "T1", date: today(), departureTime: hhmm(-150), arrivalTime: hhmm(-60), status: "In progress", origin: "Colombo", destination: "Kandy" },
    { _id: "T2", date: today(), departureTime: hhmm(-30), arrivalTime: hhmm(60), status: "In progress" },
  ];
  const r = await get("/trips/delayed");
  assert.strictEqual(r.status, 200);
  assert.strictEqual(r.body.success, true);
  assert.deepStrictEqual(r.body.data.map((t) => t.id), ["T1"]);
  assert.ok(r.body.data[0].delayMinutes >= 59 && r.body.data[0].delayMinutes <= 61);
});

test("API GET /trips/delayed/count is not mistaken for the trip CRUD routes", async () => {
  const r = await get("/trips/delayed/count");
  assert.strictEqual(r.status, 200);
  assert.deepStrictEqual(r.body.data, { count: 0, maxDelayMinutes: 0 });
});

test("API GET /trips/completed/count?date= asks the database for that day", async () => {
  savedTrips = [
    { _id: "C1", date: "2026-11-18", departureTime: "08:00", arrivalTime: "10:00", status: "Completed", updatedAt: new Date("2026-11-18T10:05:00+05:30") },
    { _id: "C2", date: "2026-11-18", departureTime: "08:00", arrivalTime: "10:00", status: "Completed", updatedAt: new Date("2026-11-18T11:00:00+05:30") },
  ];
  const r = await get("/trips/completed/count?date=2026-11-18");
  assert.strictEqual(r.status, 200);
  assert.strictEqual(lastFilter.date, "2026-11-18");
  assert.deepStrictEqual(r.body.data, { count: 2, onTime: 1, late: 1, onTimeRatePercent: 50 });
});

test("API bad query value ΓåÆ 400 from the global error handler", async () => {
  const r = await get("/trips/completed?date=20-11-2026");
  assert.strictEqual(r.status, 400);
  assert.strictEqual(r.body.success, false);
  assert.match(r.body.message, /YYYY-MM-DD/);
});

test("API the normal trip list (GET /trips) still works", async () => {
  Trip.find = () => ({ sort: async () => [] });
  try {
    const r = await get("/trips");
    assert.strictEqual(r.status, 200);
    assert.deepStrictEqual(r.body.data, []);
  } finally {
    Trip.find = fakeFind;
  }
});
