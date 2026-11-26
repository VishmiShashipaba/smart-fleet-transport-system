# KPI Calculation Test Report

| | |
|---|---|
| **Project** | Smart Fleet and Store Transportation Management System |
| **Sprint** | Sprint 3 – Integration & Testing (24 – 27 November 2026) |
| **Tester** | Oshani |
| **Task** | KPI Calculation Testing · Bug Fixing |
| **Tested on** | `Backend/sprint3/vishmi` backend (Express 5, Mongoose, Trip model) |
| **Test files** | `server/src/tests/kpiCalculation.test.js`, `server/src/tests/tripReportApi.test.js` |

## 1. What was tested

The numbers shown on the dashboard KPI cards:

| KPI | Endpoint / function | Values |
|---|---|---|
| Delayed Trips | `GET /api/trips/delayed/count` | `count`, `maxDelayMinutes` |
| Completed Trips | `GET /api/trips/completed/count` | `count`, `onTime`, `late`, `onTimeRatePercent` |
| Trip summary | `summarizeTrips()` in `utils/tripStatus.js` | counts per status, `onTimeRate` |

Rules being checked:

- Trip times come from the Trip model: `date` + `departureTime` / `arrivalTime` (Sri Lanka time).
- A trip is **delayed** when it is more than **15 minutes** (grace time) behind plan.
- A completed trip is **on time** when it finished no more than 15 minutes after its arrival time.
- **"Today"** means the Sri Lanka calendar day (UTC+05:30), whatever the server's time zone.
- When there is no data, the on-time rate is **null**, not 0 %.

## 2. How to run

```bash
cd server
npm install
npm test
```

No database is needed. KPI tests use a fake repository and a fixed clock.
The API tests start the real Express app (`app.js`, `routes/index.js`, global error handler)
and replace only `Trip.find` with sample trips.
The full suite was run with the server clock in three time zones (Asia/Colombo, UTC, America/New_York).

## 3. Test cases

| ID | Test case | Expected result | Result |
|---|---|---|---|
| KPI-D01 | Trip exactly 15 min late vs 16 min late | Only the 16 min trip is delayed | ✅ Pass |
| KPI-D02 | Still "Planned" 30 min after departure time | Counted as delayed (30 min) | ✅ Pass |
| KPI-D03 | Cancelled trip past its time | Not counted as delayed | ✅ Pass |
| KPI-D04 | No trips | `count 0`, `maxDelayMinutes 0` | ✅ Pass |
| KPI-D05 | 45 delayed trips, page 3 of 20 | KPI count = list total (45), page has 5 | ✅ Pass |
| KPI-D06 | Several delays (60, 180, 30 min) | `maxDelayMinutes` = 180 | ✅ Pass |
| KPI-D07 | One trip with missing times | KPI still works, bad record skipped | ✅ Pass (after BUG-01 fix) |
| KPI-D08 | Yesterday's trip never finished | Still delayed today (19 h) | ✅ Pass |
| KPI-D09 | Status written as "In Progress" / "in transit" | Understood as a started trip | ✅ Pass |
| KPI-C01 | 2 of 3 trips on time | `onTimeRatePercent` = 67 | ✅ Pass |
| KPI-C02 | Finished 15 min late vs 16 min late | 1 on time, 1 late | ✅ Pass |
| KPI-C03 | Finished early | On time (100 %) | ✅ Pass |
| KPI-C04 | 7 trips with mixed delays | `onTime + late = count` | ✅ Pass |
| KPI-C05 | No completed trips | `onTimeRatePercent` = null | ✅ Pass |
| KPI-C06 | One completed trip with a wrong date format | KPI still works, bad record skipped | ✅ Pass (after BUG-01 fix) |
| KPI-T01 | 00:30 Sri Lanka time, server in UTC | "Today" = the Sri Lanka day | ✅ Pass (after BUG-02 fix) |
| KPI-T02 | `?date=2026-11-18` | That day is used | ✅ Pass |
| KPI-T03 | Completed KPI at 01:00 Sri Lanka time | Database asked for the Sri Lanka "today" | ✅ Pass (after BUG-02 fix) |
| KPI-T04 | Trip 09:00 read on a UTC server | 03:30 UTC (= 09:00 Sri Lanka) | ✅ Pass (after BUG-02 fix) |
| KPI-V01 | Same query option sent twice | 400 Bad Request, no crash | ✅ Pass |
| KPI-V02 | `page=abc`, `limit=0`, `limit=2.5`, `page` twice | 400 Bad Request | ✅ Pass |
| KPI-S01 | Summary with no completed trips | `onTimeRate` = null (same as API) | ✅ Pass (after BUG-03 fix) |
| KPI-S02 | One trip of each status | Status counts add up to total | ✅ Pass |
| KPI-S03 | Same trips in summary and Delayed API | Same delayed count | ✅ Pass |
| API-01 | `GET /api/trips/delayed` through the real app | Only the late trip, correct delay | ✅ Pass |
| API-02 | `GET /api/trips/delayed/count` | Not caught by the trip CRUD routes | ✅ Pass |
| API-03 | `GET /api/trips/completed/count?date=` | Correct day sent to the database, correct counts | ✅ Pass |
| API-04 | Bad `date` value | 400 from the global error handler | ✅ Pass |
| API-05 | `GET /api/trips` (Trip CRUD) | Still works after adding the new routes | ✅ Pass |

**Result: `npm test` → 62 passed, 0 failed** (24 KPI + 5 API + 15 controller + 18 Sprint 1 logic),
in all three time zones.

## 4. Bugs found and fixed

### BUG-01 – One bad trip record breaks the whole KPI card (High)
- **Found by:** KPI-D07, KPI-C06
- **Problem:** A trip with a missing time or a wrong date format made the trip status logic throw an
  error, so the whole Delayed / Completed KPI request failed with 500. One bad record emptied the card for everyone.
- **Fix:** Every trip is checked first. Unreadable trips are skipped, and the number skipped is returned as
  `meta.skippedInvalidTrips`, so the data problem is still visible.

### BUG-02 – "Today" and trip times depended on the server's time zone (High)
- **Found by:** KPI-T01, KPI-T03, KPI-T04
- **Problem:** On a cloud server running in UTC, "today" in Sri Lanka from 00:00 to 05:30 was still
  "yesterday", and a trip at 09:00 was read as 09:00 UTC (14:30 in Sri Lanka). Delays were 5 h 30 min off.
- **Fix:** Days and trip times are calculated in Sri Lanka time (UTC+05:30). The offset can be changed with
  the `TZ_OFFSET_MINUTES` environment variable.

### BUG-03 – Summary showed 0 % on time when there was no data (Medium)
- **Found by:** KPI-S01
- **Problem:** `summarizeTrips()` returned `onTimeRate: 0` when no trip was completed, while the API returned `null`.
  The dashboard could show "0 % on time" early in the day.
- **Fix:** `onTimeRate` is now `null` when nothing is completed, the same as the API.

## 5. Integration issues found (reported to the owners, not changed here)

These were found while checking the KPI numbers against the other backend branches.

| ID | Where | Issue | Effect | Suggested fix |
|---|---|---|---|---|
| INT-01 | Dashboard KPI (`feature/lakshan-backend`, `dashboardService.js`) | "Delayed trips" counts trips whose **status is "delayed"**, but the Trip Planning screen only saves Planned / In progress / Completed / Cancelled | Dashboard "Delayed trips" is **always 0** and never matches the Delayed Trips API | Use `GET /api/trips/delayed/count` (or `getDelayedTrips()`) for the card |
| INT-02 | Dashboard KPI (`dashboardService.js`) | Needs a trip date field of type **Date**, but `Trip.date` is a **String** ("2026-11-20") | Dashboard returns **503** ("Trip model must define a Date field…") | Match on the `date` string, or change the model (agree with Vishmi / Yasith) |
| INT-03 | Dashboard KPI (`dashboardService.js`, `startOfDay`) | "Today" uses the server's local time | Same problem as BUG-02 on a UTC server | Use Sri Lanka time, as in `readDayRange()` |
| INT-04 | Trip model (`models/Trip.js`) | No fields for the real start / finish time | The finish time is taken from `updatedAt` (when the trip was marked Completed). Editing a completed trip later changes it | Add `actualStart` and `actualEnd` (Date) to the Trip model and set them when the status changes. The APIs already use them when present |

## 6. Notes for integration

- Routes are mounted in `routes/index.js` **before** the trip CRUD routes.
- `package.json` has a new `"test"` script: `node --test "src/**/*.test.js"`.
- Responses include `meta.skippedInvalidTrips`. If it is above 0, some trip records have missing or wrong times.
