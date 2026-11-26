# Live Vehicle Tracking API

The Admin live-tracking page polls the latest vehicle snapshots every 10 seconds.
The REST API is the initial transport; no WebSocket dependency is required.

## Get current vehicle locations

```http
GET /api/tracking/vehicles
```

Successful response:

```json
{
  "success": true,
  "message": "Live vehicle locations retrieved successfully",
  "data": [
    {
      "id": "vehicle-123",
      "plate": "WP ABC-1234",
      "driver": "Driver name",
      "lat": 6.9271,
      "lng": 79.8612,
      "speed": 42,
      "lastUpdate": "2026-11-26T12:00:00.000Z",
      "delayMinutes": 0,
      "trip": null
    }
  ]
}
```

`data` is an empty array when no vehicle has reported a location. Values are
real stored reports; the API does not generate demo coordinates.

## Send a GPS update

GPS providers send the latest snapshot for a vehicle:

```http
POST /api/tracking/locations
Authorization: Bearer <TRACKING_INGEST_TOKEN>
Content-Type: application/json
```

```json
{
  "vehicleId": "vehicle-123",
  "plate": "WP ABC-1234",
  "driver": "Driver name",
  "lat": 6.9271,
  "lng": 79.8612,
  "speed": 42,
  "lastUpdate": "2026-11-26T12:00:00.000Z",
  "delayMinutes": 0,
  "trip": {
    "id": "trip-1",
    "route": "Colombo - Kandy",
    "nextStop": "Kandy Branch",
    "eta": "14:30",
    "progress": 35,
    "stops": [
      { "name": "Colombo Central", "lat": 6.9271, "lng": 79.8612 },
      { "name": "Kandy Branch", "lat": 7.2906, "lng": 80.6337 }
    ]
  }
}
```

`vehicleId`, `plate`, `lat`, `lng`, and `speed` are required. Coordinates must
be decimal degrees (latitude -90..90, longitude -180..180), speed and delay
must be non-negative, and `lastUpdate` defaults to the server receive time.
`trip` may be `null`; if present it follows the existing live-tracking page's
trip/stops shape. A single latest snapshot is kept per vehicle; this is not a
historical GPS trail.

Configure a long random `TRACKING_INGEST_TOKEN` in `server/.env` (see
`server/.env.example`). The ingest route fails closed with HTTP 503 when the
token is not configured and returns HTTP 401 for a missing or invalid token.
Validation failures return HTTP 400. The normal API error handler formats
database errors.

## Storage and access

Snapshots are stored in the separate `TrackingLocation` telemetry collection,
not in the Vehicle or Trip domain collections. This avoids assuming those
schemas, which are not present in this checkout. The POST endpoint must be
called by a trusted GPS provider or integration service. The GET endpoint
currently follows the backend's existing route access policy; add the project's
server-side admin authorization middleware when it is available. The frontend's
demo login is not server-side authorization.

## Local verification

From `server/`, run `npm test`. Tests use stubbed Mongoose queries and do not
require a MongoDB server. To receive non-empty live data, configure MongoDB and
the ingest token, then have the trusted provider POST location updates.
