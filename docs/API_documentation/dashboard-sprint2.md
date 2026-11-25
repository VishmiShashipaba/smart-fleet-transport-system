# Admin Dashboard Summary API

## Endpoint

```http
GET /api/dashboard/summary
```

The route aggregates records from the registered Mongoose `Vehicle`, `Booking`,
and `Trip` models. Dashboard values are derived at request time and are not
stored in a separate collection.

## Success response

```json
{
  "success": true,
  "message": "Dashboard summary retrieved successfully",
  "data": {
    "bookings": {
      "total": 0,
      "pending": 0,
      "approved": 0,
      "rejected": 0,
      "other": 0
    },
    "vehicles": {
      "total": 0,
      "available": 0,
      "inUse": 0,
      "maintenance": 0,
      "other": 0
    },
    "trips": {
      "total": 0,
      "today": 0,
      "completed": 0,
      "ongoing": 0,
      "pending": 0,
      "cancelled": 0,
      "delayed": 0,
      "other": 0
    },
    "kpis": [
      {
        "id": "totalVehicles",
        "label": "Total vehicles",
        "category": "vehicles",
        "description": "Vehicles currently registered in the fleet",
        "value": 0
      }
    ]
  }
}
```

The `kpis` array provides stable identifiers, labels, descriptions, categories,
and values for the Admin Dashboard cards. Category totals count each record
once; unrecognized or missing statuses are included in `other`.

## Model integration

The Express route resolves the existing models from `mongoose.models` at
request time. Register the domain models as `Vehicle`, `Booking`, and `Trip`
before the first request. The models must expose a `status` field. The Trip
model must expose one of `scheduledAt`, `scheduledDate`, `date`, or `tripDate`
as its scheduled date field. If the project uses different names, set the
`fields` options when creating the service in `src/routes/dashboardRoutes.js`.

Status-to-category mappings are configurable through `statusValues` in
`createDashboardService`. The included defaults cover the statuses currently
represented by the dashboard UI and existing dashboard prototype. Update them
to the domain schemas' authoritative enums when those model modules are
available.

If one or more domain models are not registered, the endpoint responds with
HTTP 503 rather than returning fabricated zeroes. MongoDB aggregation errors
are forwarded to the existing API error middleware.

## Authentication

No server-side authentication/authorization middleware exists in this
checkout. Consequently, this route currently uses the same access policy as
the other mounted API routes. Add the project's admin middleware when its
server-side auth implementation is available; client-side demo login is not
server authorization.

## Testing

From `server/`, run:

```bash
npm test
```

The tests use Node's built-in test runner and stub model aggregation results, so
they run without a MongoDB server. They cover successful aggregation, empty
collections, status mapping, unknown statuses, invalid aggregation results,
missing models, and database error forwarding.
