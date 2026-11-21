# Dashboard Sprint 2 API

Sprint 2 adds the dashboard KPI aggregation service and summary route
registration. The implementation remains framework- and database-neutral until
the team selects the backend runtime and connects the Vehicle, Booking, and
Trip modules.

## Endpoint contract

```http
GET /api/dashboard/summary
```

The route adapter registers `GET /api/dashboard/summary` by default. The prefix
is configurable through `registerDashboardRoutes(router, controller, { apiPrefix })`.

Successful responses use the Sprint 1 envelope:

```json
{
  "success": true,
  "message": "Dashboard summary retrieved successfully",
  "data": {
    "totalVehicles": 0,
    "activeVehicles": 0,
    "pendingBookings": 0,
    "todaysTrips": 0,
    "delayedTrips": 0,
    "completedTrips": 0
  }
}
```

## Integration

Create a service with Vehicle, Booking, and Trip data sources. Each source may
be an array, a function returning an array, or an object exposing `findAll()`.

```js
const service = createDashboardService({
  vehicleRepository,
  bookingRepository,
  tripRepository,
  statusValues: {
    activeVehicles: ["available"],
    pendingBookings: ["awaiting_approval"],
    delayedTrips: ["late"],
    completedTrips: ["delivered"]
  }
});
```

The status values and predicates are configurable because the teammates'
domain models are not yet present in this repository. The service does not
persist dashboard statistics or duplicate domain records.

Use `createDashboardController({ dashboardService: service })` and
`registerDashboardRoutes(router, controller)` after selecting the HTTP
framework. Errors are forwarded to framework error middleware when `next` is
available; clients receive a generic error envelope otherwise.
