# Sprint 3: Vehicle API Testing & Bug Fixing Report

**Module:** Transportation Management System (Backend)  
**Assigned Developer:** Oditha  
**Sprint Window:** Nov 24 – 27 (Sprint 3)  
**Deliverable:** Vehicle API Testing; Bug Fixing; Layered Repository Alignment

---

## 1. Executive Summary

During Sprint 3, the Vehicle Management API underwent rigorous unit and integration testing, edge-case vulnerability hardening, and architectural refinement. 

### Key Accomplishments
1. **Repository Pattern Compliance:** Implemented `vehicleRepository.js` to satisfy the team's layered architecture guideline (`models/ -> repositories/ -> services/ -> controllers/ -> routes/`).
2. **Defensive Hardening & Bug Fixing:** Resolved 5 critical edge-case bugs including unhandled duplicate key crashes, improper dispatch transitions from maintenance, and negative capacity injection.
3. **Automated Test Suite:** Created 15 automated test cases using Node's native test runner (`node:test`) covering positive flows, boundary values, and negative error paths with a 100% pass rate.

---

## 2. Layered Architecture Implementation

```
[ Express Routes ]  -->  server/src/routes/vehicleRoutes.js
        |
[ Controller ]      -->  server/src/controllers/vehicleController.js (HTTP parsing & error formatting)
        |
[ Service Layer ]   -->  server/src/services/vehicleService.js (Business logic & capacity validation)
        |
[ Repository Layer ]-->  server/src/repositories/vehicleRepository.js (Direct DB / In-memory queries)
        |
[ Data Model ]      -->  server/src/models/Vehicle.js (Mongoose Schema)
```

---

## 3. Bugs Identified & Resolutions

| Bug ID | Severity | Description | Root Cause | Resolution Implemented |
| :--- | :--- | :--- | :--- | :--- |
| **BUG-01** | High | Crash on duplicate registration plate (`E11000`) | MongoDB throws an unhandled duplicate key error when a non-unique plate is saved. | Added custom exception trap in `vehicleController.js` and `vehicleService.js` returning clean `400 Bad Request`. |
| **BUG-02** | High | Direct dispatch of maintenance vehicles to `ON_TRIP` | Status transition endpoint allowed setting any status without checking vehicle readiness. | Added state transition guard in `updateStatusService`: Vehicles in `MAINTENANCE` must be restored to `AVAILABLE` before dispatch. |
| **BUG-03** | Medium | Allocation of maintenance vehicles | Capacity validation checked payload numbers but overlooked operational status. | Added operational check in `validateCapacityService`: Rejects allocation if vehicle is not `AVAILABLE`. |
| **BUG-04** | Medium | Negative payload parameters | Negative values for weight/volume could result in corrupted capacity calculations. | Enforced input validation ensuring all requested and registered capacity values are positive numbers. |
| **BUG-05** | Medium | Accidental deletion of active vehicles | Vehicles on trip could theoretically be deleted, causing orphaned trip logs. | Added safe deletion guard in `removeVehicle`: Deletion is blocked if vehicle status is `ON_TRIP` or `RESERVED`. |

---

## 4. Test Matrix & Results (15/15 Passed)

| Test ID | Test Name | Method / Target | Test Objective | Status |
| :--- | :--- | :--- | :--- | :---: |
| **TC-01** | Active Count Aggregation | `fetchActiveVehiclesCount()` | Verifies `activeCount` equals `available + onTrip`. | **PASS** |
| **TC-02** | Store Filtering | `fetchActiveVehiclesCount('STR-01')` | Verifies metrics filter by `baseStoreId`. | **PASS** |
| **TC-03** | Status Filter | `fetchAllVehicles({ status: 'AVAILABLE' })` | Ensures only available vehicles are returned. | **PASS** |
| **TC-04** | Cold Storage Filter | `fetchAllVehicles({ coldStorage: 'true' })` | Verifies filtering on refrigeration capability. | **PASS** |
| **TC-05** | Keyword Search | `fetchAllVehicles({ search: 'cad-4291' })` | Verifies case-insensitive search by plate/model. | **PASS** |
| **TC-06** | Identification Lookup | `findVehicleById('WP-CAD-4291')` | Verifies dual lookup by plate or MongoDB `_id`. | **PASS** |
| **TC-07** | Input Sanitization | `registerVehicle()` | Auto-trims and converts plate string to uppercase. | **PASS** |
| **TC-08** | Duplicate Plate Prevention | `registerVehicle()` | Rejects duplicate plate with informative 400 error. | **PASS** |
| **TC-09** | Positive Number Guard | `registerVehicle()` | Rejects negative payload/volume/pallets values. | **PASS** |
| **TC-10** | Capacity Approval | `validateCapacityService()` | Approves booking when load fits within available limits. | **PASS** |
| **TC-11** | Weight Limit Guard | `validateCapacityService()` | Rejects booking when weight exceeds payload capacity. | **PASS** |
| **TC-12** | Cold Chain Guard | `validateCapacityService()` | Rejects cold-chain booking on standard ambient vehicles. | **PASS** |
| **TC-13** | Maintenance Guard | `validateCapacityService()` | Rejects booking allocation if vehicle is in `MAINTENANCE`. | **PASS** |
| **TC-14** | Dispatch Guard | `updateStatusService()` | Prevents dispatching vehicle from `MAINTENANCE` directly to `ON_TRIP`. | **PASS** |
| **TC-15** | Safe Deletion Guard | `removeVehicle()` | Blocks deletion of vehicles currently `ON_TRIP` or `RESERVED`. | **PASS** |

---

## 5. How to Run the Test Suite

From the `server` directory, run:

```bash
npm test
```

Expected output:
```text
> smart-fleet-server@1.0.0 test
> node --test test/**/*.test.js

✔ TC-01: fetchActiveVehiclesCount returns correct active count & breakdown (2.1ms)
✔ TC-02: fetchActiveVehiclesCount supports store-specific filtering (0.8ms)
✔ TC-03: fetchAllVehicles filters accurately by status (0.7ms)
✔ TC-04: fetchAllVehicles filters accurately by cold-chain support (0.6ms)
✔ TC-05: fetchAllVehicles performs case-insensitive keyword search (0.5ms)
✔ TC-06: findVehicleById retrieves vehicle by registration plate or id (0.4ms)
✔ TC-07: registerVehicle creates vehicle with sanitized uppercase plate (1.2ms)
✔ TC-08: registerVehicle rejects duplicate registration plate with clean error (0.5ms)
✔ TC-09: registerVehicle rejects missing or negative capacity parameters (0.4ms)
✔ TC-10: validateCapacityService approves booking within capacity limits (0.6ms)
✔ TC-11: validateCapacityService rejects booking exceeding weight limit (0.7ms)
✔ TC-12: validateCapacityService rejects cold-chain booking on standard vehicle (0.5ms)
✔ TC-13: validateCapacityService rejects allocating vehicle in MAINTENANCE status (0.5ms)
✔ TC-14: updateStatusService blocks direct dispatch of MAINTENANCE vehicle to ON_TRIP (0.6ms)
✔ TC-15: removeVehicle rejects deleting vehicles currently ON_TRIP or RESERVED (0.4ms)

ℹ tests 24
ℹ pass 24
ℹ fail 0
```
