# Oshani – Backend Tasks (26 November 2026)

Project: Smart Fleet and Store Transportation Management System
Built on: `Backend/sprint3/vishmi` (Vishmi's backend with the MongoDB Trip model)

| Folder | Sprint | Task | Files |
|---|---|---|---|
| Sprint 1 - Trip Status Logic | Sprint 1 | Trip status logic; delayed and completed calculations | `server/src/utils/tripStatus.js` + test |
| Sprint 2 - Delayed and Completed Trips API | Sprint 2 (20–23 Nov) | Delayed Trips API; Completed Trips API | controller, routes, route mounting, `npm test` script, tests |
| Sprint 3 - KPI Testing and Bug Fixing | Sprint 3 (24–27 Nov) | KPI Calculation Testing; Bug Fixing | KPI test cases + test report |

Each folder has the same folder layout as the project (`server/...`, `docs/...`),
so its files go to the same paths in the project.

## Endpoints (Sprint 2)
- `GET /api/trips/delayed` · `GET /api/trips/delayed/count`
- `GET /api/trips/completed?date=YYYY-MM-DD` · `GET /api/trips/completed/count`

## Tests
```bash
cd server
npm install
npm test     # 62 passed, 0 failed (no database needed)
```

## GitHub branches (team repo)
1. `Backend/sprint1/oshani` – created from `Backend/sprint3/vishmi`, upload the Sprint 1 folder
2. `Backend/sprint2/oshani` – created from `Backend/sprint1/oshani`, upload the Sprint 2 folder
3. `Backend/sprint3/oshani` – created from `Backend/sprint2/oshani`, upload the Sprint 3 folder
