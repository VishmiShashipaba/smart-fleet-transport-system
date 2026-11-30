# Smart Fleet Transport - Backend API (Sprint 1)

This backend service powers the Smart Fleet & Transportation Management System.

## Sprint 1 Deliverables (Assigned to: Oditha)

1. **Vehicle Management API** (Complete CRUD Operations)
2. **Active Vehicles Count API** (Endpoint for fleet KPIs & live status tracking)

---

## Prerequisites
- Node.js (v18+)
- MongoDB (Running locally or a MongoDB Atlas URI)

---

## Setup & Running

1. **Navigate to the server directory**:
   ```bash
   cd server
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Configure environment**:
   Copy `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```
   *(Update `MONGODB_URI` if using MongoDB Atlas)*

4. **Seed initial fleet data (optional)**:
   ```bash
   npm run seed
   ```

5. **Start Development Server**:
   ```bash
   npm run dev
   ```
   Server will start at: `http://localhost:5000`

---

## API Endpoints Reference

### 1. Active Vehicles Count (Sprint 1 Feature)
- **URL**: `GET /api/vehicles/active-count` (or `/api/vehicles/active/count`)
- **Query Params (Optional)**:
  - `baseStoreId=STR-01`
- **Response**:
```json
{
  "success": true,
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

### 2. Get All Vehicles
- **URL**: `GET /api/vehicles`
- **Query Filters (Optional)**:
  - `status=AVAILABLE`
  - `type=Light Cargo Van`
  - `baseStoreId=STR-01`
  - `coldStorage=true`
  - `search=CAD-4291`
- **Response**:
```json
{
  "success": true,
  "count": 6,
  "data": [ ... ]
}
```

---

### 3. Get Vehicle by ID or Plate
- **URL**: `GET /api/vehicles/:id`
- **Example**: `GET /api/vehicles/WP-CAD-4291` or `GET /api/vehicles/673c6b...`
- **Response**:
```json
{
  "success": true,
  "data": {
    "_id": "673c6b...",
    "regNumber": "WP-CAD-4291",
    "makeModel": "Mercedes-Benz Sprinter 314 CDI",
    "type": "Light Cargo Van",
    "status": "AVAILABLE",
    "baseStoreId": "STR-01",
    "maxWeightKg": 1400,
    "maxVolumeM3": 11.5,
    "maxPallets": 4,
    "driver": {
      "name": "Kamal Perera",
      "phone": "+94 77 123 4567"
    }
  }
}
```

---

### 4. Create Vehicle
- **URL**: `POST /api/vehicles`
- **Body**:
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
    "license": "B-998812",
    "rating": 4.8,
    "experienceYears": 5
  }
}
```

---

### 5. Update Vehicle
- **URL**: `PUT /api/vehicles/:id`
- **Body**: (Any fields to update)
```json
{
  "status": "ON_TRIP",
  "currentWeightKg": 1800
}
```

---

### 6. Delete Vehicle
- **URL**: `DELETE /api/vehicles/:id`
- **Response**:
```json
{
  "success": true,
  "message": "Vehicle WP-NC-9912 deleted successfully"
}
```
