import assert from "node:assert/strict";
import test from "node:test";
import mongoose from "mongoose";
import "../src/models/TrackingLocation.js";
import app from "../src/app.js";

const TrackingLocation = mongoose.models.TrackingLocation;

async function request(path, options = {}) {
  const server = await new Promise((resolve) => {
    const listeningServer = app.listen(0, () => resolve(listeningServer));
  });
  const { port } = server.address();
  try {
    return await fetch(`http://127.0.0.1:${port}${path}`, options);
  } finally {
    await new Promise((resolve, reject) => {
      server.close((error) => (error ? reject(error) : resolve()));
    });
  }
}

function stubFind(t, execute) {
  const original = TrackingLocation.find;
  TrackingLocation.find = () => ({
    sort() {
      return this;
    },
    lean() {
      return this;
    },
    exec: execute,
  });
  t.after(() => {
    TrackingLocation.find = original;
  });
}

test("GET /api/tracking/vehicles returns an empty list when no GPS reports exist", async (t) => {
  stubFind(t, async () => []);

  const response = await request("/api/tracking/vehicles");
  const body = await response.json();

  assert.equal(response.status, 200);
  assert.equal(body.success, true);
  assert.deepEqual(body.data, []);
});

test("GET /api/tracking/vehicles returns the page's vehicle response shape", async (t) => {
  stubFind(t, async () => [
    {
      vehicleId: "vehicle-123",
      plate: "WP ABC-1234",
      driver: "Test Driver",
      lat: 6.9271,
      lng: 79.8612,
      speed: 42,
      lastUpdate: new Date("2026-11-26T12:00:00.000Z"),
      delayMinutes: 3,
      trip: {
        id: "trip-1",
        route: "Colombo - Kandy",
        nextStop: "Kandy",
        eta: "14:30",
        progress: 35,
        stops: [{ name: "Kandy", lat: 7.2906, lng: 80.6337 }],
      },
    },
  ]);

  const response = await request("/api/tracking/vehicles");
  const body = await response.json();

  assert.equal(response.status, 200);
  assert.deepEqual(body.data[0], {
    id: "vehicle-123",
    plate: "WP ABC-1234",
    driver: "Test Driver",
    lat: 6.9271,
    lng: 79.8612,
    speed: 42,
    lastUpdate: "2026-11-26T12:00:00.000Z",
    delayMinutes: 3,
    trip: {
      id: "trip-1",
      route: "Colombo - Kandy",
      nextStop: "Kandy",
      eta: "14:30",
      progress: 35,
      stops: [{ name: "Kandy", lat: 7.2906, lng: 80.6337 }],
    },
  });
});

test("POST /api/tracking/locations rejects requests without the ingest token", async (t) => {
  const originalToken = process.env.TRACKING_INGEST_TOKEN;
  delete process.env.TRACKING_INGEST_TOKEN;
  t.after(() => {
    if (originalToken === undefined) delete process.env.TRACKING_INGEST_TOKEN;
    else process.env.TRACKING_INGEST_TOKEN = originalToken;
  });

  const response = await request("/api/tracking/locations", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ vehicleId: "vehicle-123" }),
  });
  const body = await response.json();

  assert.equal(response.status, 503);
  assert.equal(body.success, false);
  assert.match(body.message, /not configured/);
});

test("POST /api/tracking/locations rejects an invalid ingest token", async (t) => {
  const originalToken = process.env.TRACKING_INGEST_TOKEN;
  process.env.TRACKING_INGEST_TOKEN = "expected-token";
  t.after(() => {
    if (originalToken === undefined) delete process.env.TRACKING_INGEST_TOKEN;
    else process.env.TRACKING_INGEST_TOKEN = originalToken;
  });

  const response = await request("/api/tracking/locations", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: "Bearer wrong-token",
    },
    body: JSON.stringify({}),
  });
  const body = await response.json();

  assert.equal(response.status, 401);
  assert.equal(body.success, false);
});

test("POST /api/tracking/locations validates and stores authenticated GPS updates", async (t) => {
  const originalToken = process.env.TRACKING_INGEST_TOKEN;
  process.env.TRACKING_INGEST_TOKEN = "test-tracking-token";
  t.after(() => {
    if (originalToken === undefined) delete process.env.TRACKING_INGEST_TOKEN;
    else process.env.TRACKING_INGEST_TOKEN = originalToken;
  });

  const originalUpdate = TrackingLocation.findOneAndUpdate;
  TrackingLocation.findOneAndUpdate = async (_filter, update) => ({
    ...update.$set,
  });
  t.after(() => {
    TrackingLocation.findOneAndUpdate = originalUpdate;
  });

  const response = await request("/api/tracking/locations", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: "Bearer test-tracking-token",
    },
    body: JSON.stringify({
      vehicleId: "vehicle-123",
      plate: "WP ABC-1234",
      driver: "Test Driver",
      lat: 6.9271,
      lng: 79.8612,
      speed: 42,
      lastUpdate: "2026-11-26T12:00:00.000Z",
      trip: null,
    }),
  });
  const body = await response.json();

  assert.equal(response.status, 200);
  assert.equal(body.success, true);
  assert.equal(body.data.id, "vehicle-123");
  assert.equal(body.data.lat, 6.9271);
});

test("POST /api/tracking/locations rejects invalid coordinates", async (t) => {
  const originalToken = process.env.TRACKING_INGEST_TOKEN;
  process.env.TRACKING_INGEST_TOKEN = "test-tracking-token";
  t.after(() => {
    if (originalToken === undefined) delete process.env.TRACKING_INGEST_TOKEN;
    else process.env.TRACKING_INGEST_TOKEN = originalToken;
  });

  const response = await request("/api/tracking/locations", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: "Bearer test-tracking-token",
    },
    body: JSON.stringify({
      vehicleId: "vehicle-123",
      plate: "WP ABC-1234",
      lat: 125,
      lng: 79.8612,
      speed: 42,
    }),
  });
  const body = await response.json();

  assert.equal(response.status, 400);
  assert.equal(body.success, false);
  assert.match(body.message, /lat must be a valid number/);
});

test("GET /api/tracking/vehicles forwards database failures to error middleware", async (t) => {
  stubFind(t, async () => {
    throw new Error("database unavailable");
  });

  const response = await request("/api/tracking/vehicles");
  const body = await response.json();

  assert.equal(response.status, 500);
  assert.equal(body.success, false);
  assert.match(body.message, /database unavailable/);
});
