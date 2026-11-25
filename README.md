# Smart Fleet and Store Transportation Management System

Group project (Fuchsius). Centralised platform to manage transportation between the company's three stores:
bookings, vehicle allocation, trip planning, live GPS tracking, dashboards and reports.

## Project structure

```
smart-fleet-transport-system/
├── client-admin/            React + Tailwind - Admin Dashboard
├── client-store/            React + Tailwind - Store Manager / User Portal
├── server/                  Node.js / Express / MongoDB backend
│   ├── src/
│   │   ├── config/          Database connection (db.js)
│   │   ├── models/          Mongoose schemas (Vehicle, Booking, Trip, User...)
│   │   ├── repositories/    Database queries for each model
│   │   ├── services/        Business logic
│   │   ├── controllers/     Handle the request and send the response
│   │   ├── routes/          Express routes (mounted in routes/index.js)
│   │   ├── middleware/      Error handling, auth, validation
│   │   ├── utils/           Helpers (logger, asyncHandler)
│   │   ├── app.js           Express app setup
│   │   └── server.js        Entry point (connects DB, starts server)
│   ├── .env.example         Template for .env
│   └── package.json
├── docs/
└── README.md
```

## Run the backend

```bash
cd server
npm install
cp .env.example .env        # Windows PowerShell: Copy-Item .env.example .env
# edit .env and set MONGO_URI (local MongoDB or MongoDB Atlas)
npm run dev
```

Open http://localhost:5000/api/health - it should show `"status":"ok"` and `"database":"connected"`.

## How to add a backend feature (for the team)

Keep one file per layer, named after the feature (example: bookings):

1. `models/Booking.js` - Mongoose schema
2. `repositories/bookingRepository.js` - queries only (find, create, update...)
3. `services/bookingService.js` - business rules, uses the repository
4. `controllers/bookingController.js` - reads `req`, calls the service, sends `res`
5. `routes/bookingRoutes.js` - then add one line in `routes/index.js`:
   `router.use("/bookings", bookingRoutes);`

Rules:
- Wrap async controllers with `asyncHandler` and `throw` errors; `middleware/errorHandler.js` sends them as JSON.
- Success responses use `{ success: true, ... }`, errors use `{ success: false, message }`.
- Never commit `.env`. Add new variables to `.env.example`.
- Use `utils/logger.js` instead of `console.log` for server messages.

## Git workflow

Work on your own branch (`feature/<name>`), push it, and open a pull request. Do not push directly to `main`.
