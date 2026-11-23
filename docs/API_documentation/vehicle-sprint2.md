# Vehicle Management & Active Fleet Count API — Sprint 2

**Module:** Transportation Management System  
**Assigned Developer:** Oditha  
**Sprint Window:** Backend Sprint 2 (Nov 20–23)  
**Layer Architecture:** Express Router &rarr; Controller (`vehicleController.js`) &rarr; Service Layer (`vehicleService.js`) &rarr; Mongoose Model (`Vehicle.js`)

---

## 1. Overview & Objectives

In Sprint 2, the Vehicle API transitions from basic CRUD to a complete business-logic layer supporting:
1. **Dynamic Fleet Aggregation**: Live calculation of active fleet vehicles (`AVAILABLE` + `ON_TRIP`) with breakdown by status.
2. **Flexible Query Engine**: Multi-parameter search by registration plate, driver name, vehicle classification, base store, and cold storage capabilities.
3. **Capacity Validation Engine (`POST /api/vehicles/:id/check-capacity`)**: Validates if a vehicle has enough weight, volume, and pallet capacity for a booking, checking active refrigeration requirements.
4. **Status Lifecycle Transitions (`PATCH /api/vehicles/:id/status`)**: Allows trip dispatchers and store managers to transition vehicle states (`AVAILABLE` &rarr; `RESERVED` &rarr; `ON_TRIP` &rarr; `MAINTENANCE`).
5. **Zero-Downtime Resilience**: Seamless fallback to in-memory fleet data when MongoDB is offline, switching automatically to cloud MongoDB Atlas when connected.

---

## 2. API Endpoints Reference

### 2.1. Active Vehicles Count (KPI)
Calculates active fleet count for the dashboard KPI cards.

* **Method:** `GET`
* **URL:** `/api/vehicles/active-count` (also alias `/api/vehicles/active/count`)
* **Query Parameters (Optional):**
  * `baseStoreId` (string) — Filter counts by base store location (e.g. `STR-01`)
* **Success Response (200 OK):**
```json
{
  "success": true,
  "source": "mongodb",
  "data": {
    "activeCount": 5,
    "breakdown": {
      "total": 6,
      "active": 5,
      "available": 4,
      "onTrip": 1,
      "maintenance": 1,
      "reserved": 0
    }
  }
}
```

---

### 2.2. Get All Vehicles (with Filters & Search)
Retrieves the fleet collection with multi-field search and status filters.

* **Method:** `GET`
* **URL:** `/api/vehicles`
* **Query Parameters (Optional):**
  * `status` (string) — `AVAILABLE`, `ON_TRIP`, `MAINTENANCE`, `RESERVED`
  * `type` (string) — e.g. `Light Cargo Van`, `Medium Box Truck`, `Refrigerated Truck`
  * `baseStoreId` (string) — e.g. `STR-01`, `STR-02`, `STR-03`
  * `coldStorage` (boolean) — `true` / `false`
  * `search` (string) — Case-insensitive search on plate, make/model, or driver name
* **Success Response (200 OK):**
```json
{
  "success": true,
  "source": "mongodb",
  "count": 6,
  "data": [
    {
      "_id": "673c6b12a...",
      "regNumber": "WP-CAD-4291",
      "makeModel": "Mercedes-Benz Sprinter 314 CDI",
      "type": "Light Cargo Van",
      "status": "AVAILABLE",
      "baseStoreId": "STR-01",
      "maxWeightKg": 1400,
      "maxVolumeM3": 11.5,
      "maxPallets": 4,
      "coldStorageSupported": false,
      "driver": {
        "name": "Kamal Perera",
        "phone": "+94 77 123 4567",
        "rating": 4.9
      }
    }
  ]
}
```

---

### 2.3. Check Capacity & Eligibility (Sprint 2 Engine)
Validates whether a specific vehicle can take a booking load.

* **Method:** `POST`
* **URL:** `/api/vehicles/:id/check-capacity`
* **Request Body:**
```json
{
  "weightKg": 1200,
  "volumeM3": 8.0,
  "pallets": 3,
  "requiresColdStorage": false
}
```
* **Success Response - Eligible (200 OK):**
```json
{
  "success": true,
  "data": {
    "vehicleId": "673c6b...",
    "regNumber": "WP-CAD-4291",
    "makeModel": "Mercedes-Benz Sprinter 314 CDI",
    "status": "AVAILABLE",
    "isEligible": true,
    "failureReasons": [],
    "capacitySummary": {
      "maxWeightKg": 1400,
      "currentWeightKg": 0,
      "availableWeightKg": 1400,
      "maxVolumeM3": 11.5,
      "currentVolumeM3": 0,
      "availableVolumeM3": 11.5,
      "maxPallets": 4,
      "currentPallets": 0,
      "availablePallets": 4,
      "coldStorageSupported": false
    }
  }
}
```
* **Success Response - Ineligible (200 OK):**
```json
{
  "success": true,
  "data": {
    "regNumber": "WP-CAD-4291",
    "status": "AVAILABLE",
    "isEligible": false,
    "failureReasons": [
      "Requested weight (2000 kg) exceeds available payload (1400 kg).",
      "Booking requires active cold storage, but this vehicle is not equipped with refrigeration."
    ]
  }
}
```

---

### 2.4. Update Vehicle Status (Sprint 2 Dispatch)
Transitions a vehicle's operational status during booking approval or trip assignment.

* **Method:** `PATCH`
* **URL:** `/api/vehicles/:id/status`
* **Request Body:**
```json
{
  "status": "ON_TRIP",
  "currentTrip": {
    "tripId": "TRP-2026-102",
    "destinationStoreId": "STR-02"
  }
}
```
* **Success Response (200 OK):**
```json
{
  "success": true,
  "message": "Vehicle status changed to ON_TRIP",
  "data": { ... }
}
```

---

### 2.5. Register Vehicle
* **Method:** `POST`
* **URL:** `/api/vehicles`
* **Request Body:**
```json
{
  "regNumber": "WP-NC-9912",
  "makeModel": "Toyota Dyna 150 Flatbed",
  "type": "Light Cargo Van",
  "year": 2024,
  "fuelType": "Diesel Turbo",
  "baseStoreId": "STR-01",
  "maxWeightKg": 2500,
  "maxVolumeM3": 14.0,
  "maxPallets": 6,
  "coldStorageSupported": false,
  "driver": {
    "name": "Saman Kumara",
    "phone": "+94 77 654 3210",
    "license": "B-998812"
  }
}
```

---

### 2.6. Delete Vehicle
* **Method:** `DELETE`
* **URL:** `/api/vehicles/:id`
* **Rules:** Vehicles currently `ON_TRIP` cannot be deleted (returns `400 Bad Request`).
