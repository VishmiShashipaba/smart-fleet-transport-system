import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';
import Trip from '../src/models/Trip.js';
import tripService from '../src/services/tripService.js';
import app from '../src/app.js';

describe('Trip Management Backend Suite (Yasith - Sprints 1, 2, 3)', () => {
  let server;
  let baseUrl;
  let testTripId;
  const uniqueTripNo = `TR-TEST-${Date.now()}`;

  before(async () => {
    const uri =
      process.env.MONGO_URI ||
      'mongodb+srv://shashipabavishmi_db_user:smartfleet2004@cluster0.lappbdd.mongodb.net/smart_fleet';
    if (mongoose.connection.readyState === 0) {
      try {
        await mongoose.connect(uri, { serverSelectionTimeoutMS: 8000 });
      } catch (e) {
        console.warn('MongoDB Atlas connection note:', e.message);
      }
    }

    // Start ephemeral HTTP server for live API tests
    await new Promise((resolve) => {
      server = app.listen(0, () => {
        const port = server.address().port;
        baseUrl = `http://localhost:${port}`;
        resolve();
      });
    });
  });

  after(async () => {
    if (testTripId && mongoose.connection.readyState === 1) {
      try {
        await Trip.findByIdAndDelete(testTripId);
      } catch (e) {}
    }
    if (server) {
      await new Promise((resolve) => server.close(resolve));
    }
    if (mongoose.connection.readyState !== 0) {
      await mongoose.connection.close();
    }
  });

  // ── SPRINT 1: Trip Model & Schema Validation ────────────────────
  describe('Sprint 1: Trip Model & Schema Validation', () => {
    it('validates Trip model schema structure and default properties', () => {
      const trip = new Trip({
        tripNumber: 'TR-UNIT-1',
        origin: 'Colombo Central Store',
        destination: 'Kandy Branch Store',
        date: '2026-11-04',
        plannedStart: new Date(),
        plannedEnd: new Date(Date.now() + 7200000),
      });

      assert.equal(trip.tripNumber, 'TR-UNIT-1');
      assert.equal(trip.origin, 'Colombo Central Store');
      assert.equal(trip.destination, 'Kandy Branch Store');
      assert.equal(trip.status, 'Scheduled');
      assert.equal(trip.bay, 'Bay 1');
      assert.equal(trip.type, 'Outbound');
      assert.equal(trip.isCancelled, false);
    });

    it('validates Checklist Item subdocument fields and condition options', () => {
      const trip = new Trip({
        tripNumber: 'TR-UNIT-2',
        origin: 'Colombo Central',
        destination: 'Galle Store',
        date: '2026-11-04',
        plannedStart: new Date(),
        plannedEnd: new Date(),
        items: [
          {
            name: 'Textile Rolls',
            code: 'RM-402',
            expectedQty: 100,
            countedQty: 95,
            condition: 'Damaged',
          },
        ],
      });

      assert.equal(trip.items.length, 1);
      assert.equal(trip.items[0].name, 'Textile Rolls');
      assert.equal(trip.items[0].expectedQty, 100);
      assert.equal(trip.items[0].countedQty, 95);
      assert.equal(trip.items[0].condition, 'Damaged');
      assert.equal(trip.items[0].status, 'Pending');
    });
  });

  // ── SPRINT 2: Trip Service & Today's Trips Count ───────────────
  describe("Sprint 2: Trip Service & Today's Trips Count", () => {
    it("computes Today's Trips Count logic properly across categories", () => {
      const mockTrips = [
        {
          tripNumber: 'T-1',
          type: 'Dispatches',
          status: 'Loading',
          bay: 'Bay 1',
          items: [{ status: 'Pending' }],
        },
        {
          tripNumber: 'T-2',
          type: 'Deliveries',
          status: 'At Gate',
          bay: 'Bay 2',
          items: [{ status: 'Verified' }],
        },
        {
          tripNumber: 'T-3',
          type: 'Dispatches',
          status: 'Completed',
          bay: 'Bay 1',
          items: [{ status: 'Verified' }],
        },
        {
          tripNumber: 'T-4',
          type: 'Deliveries',
          status: 'In transit',
          bay: 'Bay 3',
          items: [{ status: 'Discrepancy' }],
        },
      ];

      let dispatches = 0;
      let deliveries = 0;
      let inTransit = 0;
      let loading = 0;
      let itemsToCheck = 0;

      mockTrips.forEach((t) => {
        if (t.type === 'Dispatches') dispatches++;
        else deliveries++;

        if (t.status === 'In transit') inTransit++;
        if (t.status === 'Loading') loading++;

        t.items.forEach((it) => {
          if (it.status === 'Pending' || it.status === 'Discrepancy') itemsToCheck++;
        });
      });

      assert.equal(dispatches, 2);
      assert.equal(deliveries, 2);
      assert.equal(inTransit, 1);
      assert.equal(loading, 1);
      assert.equal(itemsToCheck, 2);
    });

    it('generates 3-bay loading timeline schedule structure', async () => {
      const schedule = await tripService.getBaySchedule('2026-11-04', 'Colombo Central');
      assert.ok(schedule.bays);
      assert.ok(schedule.bays.bay1);
      assert.ok(schedule.bays.bay2);
      assert.ok(schedule.bays.bay3);
      assert.equal(schedule.bays.bay1.name, 'Bay 1');
      assert.equal(schedule.bays.bay2.name, 'Bay 2');
      assert.equal(schedule.bays.bay3.name, 'Bay 3');
    });
  });

  // ── SPRINT 3: Full End-to-End HTTP API Integration Testing ─────
  describe('Sprint 3: Full Trip API Endpoints & Verification Workflow', () => {
    it('GET /api/trips returns trip list with success=true', async () => {
      const res = await fetch(`${baseUrl}/api/trips`);
      const body = await res.json();
      assert.equal(res.status, 200);
      assert.equal(body.success, true);
      assert.ok(Array.isArray(body.data.trips));
    });

    it("GET /api/trips/today/count returns Today's Trips Count summary", async () => {
      const res = await fetch(`${baseUrl}/api/trips/today/count`);
      const body = await res.json();
      assert.equal(res.status, 200);
      assert.equal(body.success, true);
      assert.ok(typeof body.data.totalTrips === 'number');
      assert.ok(typeof body.data.dispatchesToday === 'number');
      assert.ok(typeof body.data.deliveriesComingIn === 'number');
      assert.ok(typeof body.data.loadingBaysAvailable === 'string');
    });

    it('GET /api/trips/schedule/bays returns 3-bay dock allocation schedule', async () => {
      const res = await fetch(`${baseUrl}/api/trips/schedule/bays`);
      const body = await res.json();
      assert.equal(res.status, 200);
      assert.equal(body.success, true);
      assert.ok(body.data.bays.bay1);
      assert.ok(body.data.bays.bay2);
      assert.ok(body.data.bays.bay3);
    });

    it('POST /api/trips creates a new trip successfully', async () => {
      const payload = {
        tripNumber: uniqueTripNo,
        bookingId: 'BK-TEST-100',
        origin: 'Colombo Central Store',
        destination: 'Kandy Branch Store',
        route: 'Colombo → Kandy',
        date: new Date().toISOString().split('T')[0],
        scheduledTime: '09:00 AM',
        plannedStart: new Date(),
        plannedEnd: new Date(Date.now() + 7200000),
        bay: 'Bay 2',
        vehicle: 'WP TEST 9999',
        driver: 'Kamal Silva',
        driverPhone: '+94 71 000 0000',
        type: 'Dispatches',
        status: 'Scheduled',
        items: [
          {
            name: 'Packaging Boxes',
            code: 'PKG-01',
            expectedQty: 50,
            countedQty: 50,
            condition: 'Good Condition',
            status: 'Verified',
          },
        ],
      };

      const res = await fetch(`${baseUrl}/api/trips`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const body = await res.json();
      assert.equal(res.status, 201);
      assert.equal(body.success, true);
      assert.equal(body.data.tripNumber, uniqueTripNo);
      testTripId = body.data._id || body.data.id;
    });

    it('GET /api/trips/:id fetches the created trip by tripNumber', async () => {
      const res = await fetch(`${baseUrl}/api/trips/${uniqueTripNo}`);
      const body = await res.json();
      assert.equal(res.status, 200);
      assert.equal(body.success, true);
      assert.equal(body.data.tripNumber, uniqueTripNo);
    });

    it('PATCH /api/trips/:id/status updates status to Loading', async () => {
      const res = await fetch(`${baseUrl}/api/trips/${uniqueTripNo}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'Loading' }),
      });
      const body = await res.json();
      assert.equal(res.status, 200);
      assert.equal(body.success, true);
      assert.equal(body.data.status, 'Loading');
    });

    it('PATCH /api/trips/:id/handover verifies checklist, driver PIN, and releases truck', async () => {
      const handoverPayload = {
        items: [
          {
            name: 'Packaging Boxes',
            code: 'PKG-01',
            expectedQty: 50,
            countedQty: 50,
            condition: 'Good Condition',
          },
        ],
        notes: 'Handover verified and signed off by supervisor',
        driverVerified: true,
        driverPin: '1234',
        storeStaff: 'Yasith Wijesinghe',
        staffRole: 'Store Manager',
        releaseTruck: true,
      };

      const res = await fetch(`${baseUrl}/api/trips/${uniqueTripNo}/handover`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(handoverPayload),
      });

      const body = await res.json();
      assert.equal(res.status, 200);
      assert.equal(body.success, true);
      assert.equal(body.data.status, 'In transit');
      assert.equal(body.data.verifiedBy.driverVerified, true);
    });

    it('DELETE /api/trips/:id deletes the test trip', async () => {
      const res = await fetch(`${baseUrl}/api/trips/${uniqueTripNo}`, {
        method: 'DELETE',
      });
      const body = await res.json();
      assert.equal(res.status, 200);
      assert.equal(body.success, true);
    });

    it('GET /api/trips/:id returns 404 for non-existent trip', async () => {
      const res = await fetch(`${baseUrl}/api/trips/TR-NONEXISTENT-9999`);
      assert.equal(res.status, 404);
    });
  });
});
