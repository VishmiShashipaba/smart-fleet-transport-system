import assert from "node:assert/strict";
import test from "node:test";
import mongoose from "mongoose";
import app from "../src/app.js";

async function getSummary() {
  const server = app.listen(0);
  const { port } = server.address();
  try {
    return await fetch(`http://127.0.0.1:${port}/api/dashboard/summary`);
  } finally {
    await new Promise((resolve, reject) => {
      server.close((error) => (error ? reject(error) : resolve()));
    });
  }
}

test("returns service unavailable rather than fabricated values without models", async () => {
  assert.equal(mongoose.models.Vehicle, undefined);
  assert.equal(mongoose.models.Booking, undefined);
  assert.equal(mongoose.models.Trip, undefined);

  const response = await getSummary();
  const body = await response.json();

  assert.equal(response.status, 503);
  assert.equal(body.success, false);
  assert.match(body.message, /Vehicle, Booking, Trip/);
});

test("serves real endpoint response from registered model aggregation", async () => {
  const results = {
    Vehicle: {
      total: [{ value: 2 }],
      statuses: [
        { _id: "Available", count: 1 },
        { _id: "ON_TRIP", count: 1 },
      ],
    },
    Booking: {
      total: [{ value: 1 }],
      statuses: [{ _id: "Pending", count: 1 }],
    },
    Trip: {
      total: [{ value: 1 }],
      statuses: [{ _id: "Completed", count: 1 }],
      today: [{ value: 1 }],
    },
  };

  for (const name of ["Vehicle", "Booking", "Trip"]) {
    const definition = { status: String };
    if (name === "Trip") definition.date = Date;
    const schema = new mongoose.Schema(definition);
    const model = mongoose.model(name, schema);
    model.aggregate = (pipeline) => {
      assert.ok(pipeline[0].$facet.statuses);
      assert.ok(pipeline[0].$facet.total);
      if (name === "Trip") assert.ok(pipeline[0].$facet.today);
      return { exec: async () => [results[name]] };
    };
  }

  const response = await getSummary();
  const body = await response.json();

  assert.equal(response.status, 200);
  assert.equal(body.success, true);
  assert.equal(body.data.vehicles.total, 2);
  assert.equal(body.data.bookings.pending, 1);
  assert.equal(body.data.trips.completed, 1);
  assert.equal(body.data.kpis.length, 5);
});
