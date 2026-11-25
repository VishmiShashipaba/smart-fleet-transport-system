import assert from "node:assert/strict";
import test from "node:test";
import { createDashboardController } from "../src/controllers/dashboardController.js";
import { createDashboardService } from "../src/services/dashboardService.js";

const today = new Date(2026, 10, 25, 10, 0, 0);

function model({ total = 0, statuses = [], todayCount = 0, hasDate = false } = {}) {
  return {
    schema: {
      path(field) {
        if (field === "status") {
          return { instance: "String" };
        }
        return hasDate && field === "date" ? { instance: "Date" } : undefined;
      },
    },
    aggregate(pipeline) {
      const facets = pipeline[0].$facet;
      assert.ok(facets.total);
      assert.ok(facets.statuses);
      if (hasDate) {
        assert.ok(facets.today);
      }
      return {
        exec: async () => [
          {
            total: total ? [{ value: total }] : [],
            statuses,
            ...(hasDate
              ? { today: todayCount ? [{ value: todayCount }] : [] }
              : {}),
          },
        ],
      };
    },
  };
}

function createService({
  vehicle = {},
  booking = {},
  trip = {},
  ...options
} = {}) {
  return createDashboardService({
    models: {
      Vehicle: model(vehicle),
      Booking: model(booking),
      Trip: model({ ...trip, hasDate: true }),
    },
    now: () => today,
    ...options,
  });
}

test("aggregates summary metrics and returns reusable KPI descriptors", async () => {
  const summary = await createService({
    vehicle: {
      total: 4,
      statuses: [
        { _id: "Available", count: 2 },
        { _id: "ON_TRIP", count: 1 },
        { _id: "MAINTENANCE", count: 1 },
      ],
    },
    booking: {
      total: 5,
      statuses: [
        { _id: "Waiting for Approval", count: 2 },
        { _id: "Confirmed", count: 2 },
        { _id: "Rejected", count: 1 },
      ],
    },
    trip: {
      total: 6,
      todayCount: 3,
      statuses: [
        { _id: "Completed", count: 2 },
        { _id: "In progress", count: 1 },
        { _id: "Planned", count: 1 },
        { _id: "Cancelled", count: 1 },
        { _id: "Delayed", count: 1 },
      ],
    },
  }).getSummary();

  assert.deepEqual(summary.bookings, {
    total: 5,
    pending: 2,
    approved: 2,
    rejected: 1,
    other: 0,
  });
  assert.deepEqual(summary.vehicles, {
    total: 4,
    available: 2,
    inUse: 1,
    maintenance: 1,
    other: 0,
  });
  assert.deepEqual(summary.trips, {
    total: 6,
    today: 3,
    completed: 2,
    ongoing: 1,
    pending: 1,
    cancelled: 1,
    delayed: 1,
    other: 0,
  });
  assert.deepEqual(
    summary.kpis.map(({ id, value }) => [id, value]),
    [
      ["totalVehicles", 4],
      ["todaysTrips", 3],
      ["pendingBookings", 2],
      ["delayedTrips", 1],
      ["completedTrips", 2],
    ]
  );
});

test("returns zeroes for empty collections", async () => {
  const summary = await createService().getSummary();

  assert.equal(summary.bookings.total, 0);
  assert.equal(summary.vehicles.available, 0);
  assert.equal(summary.trips.today, 0);
  assert.ok(summary.kpis.every((kpi) => kpi.value === 0));
});

test("applies configured status values and counts unknown records as other", async () => {
  const summary = await createService({
    vehicle: {
      total: 2,
      statuses: [
        { _id: "Ready", count: 1 },
        { _id: null, count: 1 },
      ],
    },
    statusValues: {
      vehicles: { available: ["ready"] },
    },
  }).getSummary();

  assert.equal(summary.vehicles.available, 1);
  assert.equal(summary.vehicles.other, 1);
  assert.equal(summary.vehicles.total, 2);
});

test("rejects malformed aggregation data instead of returning invalid KPI values", async () => {
  const service = createService({
    booking: {
      total: 1,
      statuses: [{ _id: "Pending", count: -1 }],
    },
  });

  await assert.rejects(service.getSummary(), /invalid status count/);
});

test("reports missing domain models as service unavailable", async () => {
  const service = createDashboardService({ models: {} });

  await assert.rejects(
    service.getSummary(),
    (error) => error.status === 503 && /Vehicle, Booking, Trip/.test(error.message)
  );
});

test("forwards database errors to the Express error handler", async () => {
  const databaseError = new Error("database unavailable");
  const controller = createDashboardController({
    dashboardService: {
      async getSummary() {
        throw databaseError;
      },
    },
  });
  let forwarded;

  await controller.getSummary({}, {}, (error) => {
    forwarded = error;
  });

  assert.equal(forwarded, databaseError);
});

test("sends a standard success response", async () => {
  let responseBody;
  const response = {
    status(code) {
      assert.equal(code, 200);
      return {
        json(body) {
          responseBody = body;
          return body;
        },
      };
    },
  };
  const controller = createDashboardController({
    dashboardService: createService(),
  });

  await controller.getSummary({}, response, () => {});

  assert.equal(responseBody.success, true);
  assert.equal(
    responseBody.message,
    "Dashboard summary retrieved successfully"
  );
  assert.equal(responseBody.data.bookings.total, 0);
});
