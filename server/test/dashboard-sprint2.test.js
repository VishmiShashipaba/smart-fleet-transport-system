const assert = require("node:assert/strict");
const test = require("node:test");

const { createDashboardService } = require("../src/services/dashboardService");
const { createDashboardController } = require("../src/controllers/dashboardController");
const {
  DASHBOARD_SUMMARY_PATH,
  registerDashboardRoutes,
} = require("../src/routes/dashboardRoutes");

const today = new Date(2026, 10, 19, 10, 0, 0);

function createService(overrides = {}) {
  return createDashboardService({
    vehicleRepository: [
      { status: "Active" },
      { status: "Inactive" },
      { status: "active" },
    ],
    bookingRepository: [{ status: "Pending" }, { status: "Approved" }],
    tripRepository: [
      { scheduledDate: "2026-11-19", status: "Delayed" },
      { scheduledDate: "2026-11-19", status: "Completed" },
      { scheduledDate: "2026-11-18", status: "Completed" },
    ],
    now: () => today,
    ...overrides,
  });
}

test("aggregates the six dashboard KPIs", async () => {
  const summary = await createService().getSummary();

  assert.deepEqual(summary, {
    totalVehicles: 3,
    activeVehicles: 2,
    pendingBookings: 1,
    todaysTrips: 2,
    delayedTrips: 1,
    completedTrips: 2,
  });
});

test("supports repository findAll providers", async () => {
  const summary = await createService({
    vehicleRepository: { findAll: async () => [{ status: "active" }] },
    bookingRepository: { findAll: async () => [] },
    tripRepository: { findAll: async () => [] },
  }).getSummary();

  assert.equal(summary.totalVehicles, 1);
});

test("supports project-specific status values and predicates", async () => {
  const summary = await createService({
    statusValues: {
      activeVehicles: ["Available"],
      pendingBookings: ["awaiting_approval"],
      delayedTrips: ["late"],
      completedTrips: ["delivered"],
    },
    vehicleRepository: [{ status: "available" }],
    bookingRepository: [{ status: "awaiting_approval" }],
    tripRepository: [
      { scheduledDate: "2026-11-19", status: "late" },
      { scheduledDate: "2026-11-19", status: "delivered" },
    ],
  }).getSummary();

  assert.deepEqual(summary, {
    totalVehicles: 1,
    activeVehicles: 1,
    pendingBookings: 1,
    todaysTrips: 2,
    delayedTrips: 1,
    completedTrips: 1,
  });
});

test("controller returns the standard success response", async () => {
  let sent;
  const response = {
    status(statusCode) {
      sent = { statusCode };
      return {
        json(body) {
          sent.body = body;
          return sent;
        },
      };
    },
  };

  await createDashboardController({
    dashboardService: createService(),
  }).getSummary({}, response);

  assert.equal(sent.statusCode, 200);
  assert.equal(sent.body.success, true);
  assert.equal(sent.body.data.pendingBookings, 1);
});

test("controller forwards service failures to next middleware", async () => {
  const error = new Error("database unavailable");
  let forwarded;

  await createDashboardController({
    dashboardService: {
      async getSummary() {
        throw error;
      },
    },
  }).getSummary({}, {}, (receivedError) => {
    forwarded = receivedError;
  });

  assert.equal(forwarded, error);
});

test("registers the dashboard summary route", () => {
  let registered;
  const router = {
    get(path, handler) {
      registered = { path, handler };
    },
  };
  const controller = createDashboardController({
    dashboardService: createService(),
  });

  assert.equal(registerDashboardRoutes(router, controller), router);
  assert.equal(registered.path, DASHBOARD_SUMMARY_PATH);
  assert.equal(typeof registered.handler, "function");
});

test("supports a custom API prefix", () => {
  let registered;
  const router = {
    get(path, handler) {
      registered = { path, handler };
    },
  };
  const controller = createDashboardController({
    dashboardService: createService(),
  });

  registerDashboardRoutes(router, controller, { apiPrefix: "v1" });

  assert.equal(registered.path, "/v1/dashboard/summary");
});
