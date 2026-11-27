import test from 'node:test';
import assert from 'node:assert/strict';

import {
  fetchActiveVehiclesCount,
  fetchAllVehicles,
  findVehicleById,
  validateCapacityService,
  updateStatusService,
  removeVehicle
} from '../src/services/vehicleService.js';

test('1. KPI: fetchActiveVehiclesCount returns correct active count & breakdown', async () => {
  const result = await fetchActiveVehiclesCount();

  assert.equal(typeof result.activeCount, 'number');
  assert.ok(result.activeCount >= 0);
  assert.ok(result.breakdown);
  assert.equal(typeof result.breakdown.total, 'number');
  assert.equal(typeof result.breakdown.available, 'number');
  assert.equal(typeof result.breakdown.onTrip, 'number');

  // Active must equal available + onTrip
  assert.equal(result.activeCount, result.breakdown.available + result.breakdown.onTrip);
});

test('2. Filtering: fetchAllVehicles filters by status and base store', async () => {
  const availableRes = await fetchAllVehicles({ status: 'AVAILABLE' });
  assert.ok(Array.isArray(availableRes.data));
  availableRes.data.forEach(v => {
    assert.equal(v.status, 'AVAILABLE');
  });

  const searchRes = await fetchAllVehicles({ search: 'CAD-4291' });
  assert.ok(searchRes.data.length >= 1);
  assert.equal(searchRes.data[0].regNumber, 'WP-CAD-4291');
});

test('3. Query: findVehicleById retrieves vehicle by registration plate', async () => {
  const vehicle = await findVehicleById('WP-CAD-4291');
  assert.ok(vehicle);
  assert.equal(vehicle.regNumber, 'WP-CAD-4291');
  assert.equal(vehicle.makeModel, 'Mercedes-Benz Sprinter 314 CDI');
});

test('4. Capacity Engine: approves booking load within vehicle payload limits', async () => {
  // Vehicle WP-CAD-4291: maxWeight = 1400kg, maxVolume = 11.5m3, maxPallets = 4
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

test('5. Capacity Engine: rejects booking load exceeding payload weight limit', async () => {
  // Vehicle WP-CAD-4291 has maxWeight = 1400kg. Request 2000kg.
  const validation = await validateCapacityService('WP-CAD-4291', {
    weightKg: 2000,
    volumeM3: 5.0,
    pallets: 2,
    requiresColdStorage: false
  });

  assert.ok(validation);
  assert.equal(validation.isEligible, false);
  assert.ok(validation.failureReasons.some(r => r.includes('exceeds available payload')));
});

test('6. Capacity Engine: rejects cold chain booking if vehicle has no refrigeration', async () => {
  // Vehicle WP-CAD-4291 does not have cold storage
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

test('7. Capacity Engine: approves cold chain booking if vehicle has refrigeration', async () => {
  // Vehicle CP-LK-3094 has cold storage supported
  const validation = await validateCapacityService('CP-LK-3094', {
    weightKg: 1000,
    volumeM3: 5.0,
    pallets: 2,
    requiresColdStorage: true
  });

  assert.ok(validation);
  assert.equal(validation.isEligible, true);
  assert.equal(validation.failureReasons.length, 0);
});

test('8. Lifecycle: updateStatusService changes status and validates enum values', async () => {
  const updated = await updateStatusService('WP-CAD-4291', 'RESERVED');
  assert.ok(updated);
  assert.equal(updated.data.status, 'RESERVED');

  // Should throw on invalid status
  await assert.rejects(
    async () => {
      await updateStatusService('WP-CAD-4291', 'FLYING');
    },
    { message: /Invalid status 'FLYING'/ }
  );

  // Restore status back to AVAILABLE
  await updateStatusService('WP-CAD-4291', 'AVAILABLE');
});

test('9. Safety check: removeVehicle rejects deleting a vehicle ON_TRIP', async () => {
  // Vehicle WP-NB-8824 is currently ON_TRIP
  await assert.rejects(
    async () => {
      await removeVehicle('WP-NB-8824');
    },
    { message: /Cannot delete a vehicle that is currently ON_TRIP/ }
  );
});
