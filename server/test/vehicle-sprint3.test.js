import test from 'node:test';
import assert from 'node:assert/strict';

import {
  fetchActiveVehiclesCount,
  fetchAllVehicles,
  findVehicleById,
  registerVehicle,
  modifyVehicle,
  updateStatusService,
  removeVehicle,
  validateCapacityService
} from '../src/services/vehicleService.js';

test('TC-01: fetchActiveVehiclesCount returns correct active count & breakdown', async () => {
  const result = await fetchActiveVehiclesCount();

  assert.equal(typeof result.activeCount, 'number');
  assert.ok(result.activeCount >= 0);
  assert.ok(result.breakdown);
  assert.equal(typeof result.breakdown.total, 'number');
  assert.equal(typeof result.breakdown.available, 'number');
  assert.equal(typeof result.breakdown.onTrip, 'number');

  // Active vehicles must equal available + onTrip
  assert.equal(result.activeCount, result.breakdown.available + result.breakdown.onTrip);
});

test('TC-02: fetchActiveVehiclesCount supports store-specific filtering', async () => {
  const result = await fetchActiveVehiclesCount('STR-01');
  assert.ok(result);
  assert.ok(result.breakdown.total >= 0);
});

test('TC-03: fetchAllVehicles filters accurately by status', async () => {
  const availableRes = await fetchAllVehicles({ status: 'AVAILABLE' });
  assert.ok(Array.isArray(availableRes.data));
  availableRes.data.forEach(v => {
    assert.equal(v.status, 'AVAILABLE');
  });
});

test('TC-04: fetchAllVehicles filters accurately by cold-chain support', async () => {
  const coldRes = await fetchAllVehicles({ coldStorage: 'true' });
  assert.ok(Array.isArray(coldRes.data));
  coldRes.data.forEach(v => {
    assert.equal(v.coldStorageSupported, true);
  });
});

test('TC-05: fetchAllVehicles performs case-insensitive keyword search', async () => {
  const searchRes = await fetchAllVehicles({ search: 'cad-4291' });
  assert.ok(searchRes.data.length >= 1);
  assert.equal(searchRes.data[0].regNumber, 'WP-CAD-4291');
});

test('TC-06: findVehicleById retrieves vehicle by registration plate or id', async () => {
  const vehicle = await findVehicleById('WP-CAD-4291');
  assert.ok(vehicle);
  assert.equal(vehicle.regNumber, 'WP-CAD-4291');
  assert.equal(vehicle.makeModel, 'Mercedes-Benz Sprinter 314 CDI');
});

test('TC-07: registerVehicle creates vehicle with sanitized uppercase plate', async () => {
  const testPlate = `TEST-${Date.now().toString().slice(-4)}`;
  const created = await registerVehicle({
    regNumber: testPlate.toLowerCase(),
    makeModel: 'Toyota Dyna Sprint3 Test',
    type: 'Light Cargo Van',
    maxWeightKg: 2000,
    maxVolumeM3: 12.0,
    maxPallets: 4,
    baseStoreId: 'STR-01'
  });

  assert.ok(created);
  assert.equal(created.data.regNumber, testPlate.toUpperCase());
});

test('TC-08: registerVehicle rejects duplicate registration plate with clean error', async () => {
  await assert.rejects(
    async () => {
      await registerVehicle({
        regNumber: 'WP-CAD-4291',
        makeModel: 'Duplicate Van',
        maxWeightKg: 2000,
        maxVolumeM3: 10.0,
        maxPallets: 4
      });
    },
    { message: /already exists in fleet/ }
  );
});

test('TC-09: registerVehicle rejects missing or negative capacity parameters', async () => {
  await assert.rejects(
    async () => {
      await registerVehicle({
        regNumber: 'WP-NEG-0001',
        makeModel: 'Invalid Payload Truck',
        maxWeightKg: -500,
        maxVolumeM3: 10,
        maxPallets: 4
      });
    },
    { message: /must be a positive number/ }
  );
});

test('TC-10: validateCapacityService approves booking within capacity limits', async () => {
  const validation = await validateCapacityService('WP-CAD-4291', {
    weightKg: 800,
    volumeM3: 5.0,
    pallets: 2,
    requiresColdStorage: false
  });

  assert.ok(validation);
  assert.equal(validation.isEligible, true);
  assert.equal(validation.failureReasons.length, 0);
  assert.equal(validation.capacitySummary.maxWeightKg, 1400);
});

test('TC-11: validateCapacityService rejects booking exceeding weight limit', async () => {
  const validation = await validateCapacityService('WP-CAD-4291', {
    weightKg: 2500,
    volumeM3: 5.0,
    pallets: 2,
    requiresColdStorage: false
  });

  assert.ok(validation);
  assert.equal(validation.isEligible, false);
  assert.ok(validation.failureReasons.some(r => r.includes('exceeds available')));
});

test('TC-12: validateCapacityService rejects cold-chain booking on standard vehicle', async () => {
  const validation = await validateCapacityService('WP-CAD-4291', {
    weightKg: 500,
    volumeM3: 3.0,
    pallets: 1,
    requiresColdStorage: true
  });

  assert.ok(validation);
  assert.equal(validation.isEligible, false);
  assert.ok(validation.failureReasons.some(r => r.includes('cold storage')));
});

test('TC-13: validateCapacityService rejects allocating vehicle in MAINTENANCE status', async () => {
  // WP-LH-1193 is currently in MAINTENANCE status
  const validation = await validateCapacityService('WP-LH-1193', {
    weightKg: 200,
    volumeM3: 1.0,
    pallets: 1,
    requiresColdStorage: false
  });

  assert.ok(validation);
  assert.equal(validation.isEligible, false);
  assert.ok(validation.failureReasons.some(r => r.includes('MAINTENANCE')));
});

test('TC-14: updateStatusService blocks direct dispatch of MAINTENANCE vehicle to ON_TRIP', async () => {
  await assert.rejects(
    async () => {
      await updateStatusService('WP-LH-1193', 'ON_TRIP');
    },
    { message: /must be set to AVAILABLE before being dispatched/ }
  );
});

test('TC-15: removeVehicle rejects deleting vehicles currently ON_TRIP or RESERVED', async () => {
  // WP-NB-8824 is ON_TRIP
  await assert.rejects(
    async () => {
      await removeVehicle('WP-NB-8824');
    },
    { message: /currently ON_TRIP/ }
  );
});
