# Booking Management Module

**Smart Fleet and Store Transportation Management System – Admin Portal**
**Developer:** Oshani
**Sprint 3 tasks:** Booking Module Integration · Booking UI Testing (Nov 14–17)

This module joins the booking pages built by three team members into **one Booking module**
inside the team admin app. I rebuilt my Sprint 1 booking design in React, then integrated
Oditha's and Hansani's booking pages with it, so the admin can move between all of them with one set of tabs.

With my pages an admin can see every store-to-store transport booking, approve or reject requests,
create new bookings, open a booking to assign a vehicle and driver, and see a log of every change.

## Who built what
| Part | Built by | Page in the app | Code |
| --- | --- | --- | --- |
| Booking Management Dashboard, Booking List, Booking Details, Activity Log | **Oshani** (Sprint 1 + 3) | `/bookings`, `/bookings/:id`, `/bookings/activity` | `BookingManagement.jsx`, `BookingDetails.jsx`, `BookingActivity.jsx` |
| Booking Filters, Search, Booking Approval UI | **Oditha** (Sprint 2) | `/bookings/approvals` | `oditha/` |
| Booking Status Updates, Booking History UI | **Hansani** (Sprint 2) | `/bookings/status`, `/bookings/history` | `hansani/` |
| **Integration** (tabs, routes, shared layout) + **Booking UI Testing** | **Oshani** (Sprint 3) | all booking pages | `BookingTabs.jsx`, `TeamBookingPage.jsx`, `App.jsx`, tests |

---

## Screenshots

### Booking Management (`/bookings`)
![Booking list](screenshots/booking-list.png)

### Booking Details (`/bookings/BK-1048`)
![Booking details](screenshots/booking-details.png)

### New booking form (with the calendar)
![New booking form](screenshots/new-booking-form.png)

### Booking Activity Log (`/bookings/activity`)
![Booking activity log](screenshots/booking-activity.png)

### Oditha's Filters & Approval page, inside the module (`/bookings/approvals`)
![Filters and approval](screenshots/integration-oditha-approval.png)

### Hansani's Booking Status page, inside the module (`/bookings/status`)
![Booking status](screenshots/integration-hansani-status.png)

### Hansani's Booking History page, inside the module (`/bookings/history`)
![Booking history](screenshots/integration-hansani-history.png)

---

## Features

**Booking tabs (all booking pages)**
- Dashboard & List · Filters & Approval · Status · History – one click to move between the team's booking pages

**Booking Management page (Oshani)**
- Summary cards: Total, Awaiting approval, Confirmed, Unassigned – click a card to filter the table
- Search by booking ID, store or requester
- Status filter (Pending, Confirmed, In transit, Needs vehicle, Rejected)
- **Approve** and **Reject** buttons for pending bookings
- **+ New booking** form with a **calendar** for the pickup date and a time picker
- Form checks: required fields, pickup and destination must be different, pickup date cannot be in the past
- Live trip update box for the booking that is on the road
- Click any row to open its details
- 🕘 Clock icon next to "+ New booking" opens the Activity Log

**Booking Details page (Oshani)**
- Route, pickup time, destination and cargo load
- Assigned vehicle and driver
- Booking timeline (submitted → assigned → trip starts, or "Rejected")
- Dispatcher notes
- **Edit booking** (with the same date and time picker), **Assign vehicle** and **Add a note** forms
- A rejected booking cannot get a vehicle
- "Booking not found" message for a wrong booking ID

**Booking Activity Log page (Oshani)**
- Every change is saved with its time: Created, Approved, Rejected, Vehicle assigned, Edited, Note added
- Newest records first
- Search by booking ID, route or details, and filter by action
- Click a record to open that booking
- This is different from Hansani's **History** page: the Activity Log shows *changes* to the
  current bookings, and Hansani's page shows *finished* bookings

**Teammates' pages**
- **Oditha** – advanced filters, search and the Review & Approve popup
- **Hansani** – Booking Status & Tracking (update a booking's status) and Booking History

---

## Technologies
| Tool | Used for |
| --- | --- |
| React 18 | Building the pages as components |
| React Router | Page addresses for all booking pages, and the booking tabs |
| Plain CSS (`Booking.css`) | Styling my pages, same look as my Sprint 1 design |
| lucide-react | Icons in Oditha's pages |
| Vite | Running and building the app |
| Vitest + Testing Library | Automatic tests |

---

## How to run
Inside the `client-admin` folder:
```bash
npm install
npm run dev
```
Then open **http://localhost:5173** in the browser, click **Log in** and sign in with the demo account:

| Email | Password |
| --- | --- |
| `admin@smartfleet.com` | `admin123` |

After login, open **http://localhost:5173/bookings**, or click **"Bookings"** in the sidebar on any admin page.
(After login the app goes back to the Home page, which has no sidebar.)

> Do not open `index.html` directly or with Live Server – a React app needs `npm run dev`,
> otherwise you will see a white page.

**Live tracking without the backend:** create a file called `.env` in the `client-admin` folder with this line,
then start `npm run dev` again. The vehicles will move on the map in demo mode.
```
VITE_USE_MOCK=true
```

## How to run the tests
Inside the `client-admin` folder:
```bash
npm test
```
All 32 booking tests pass (21 page tests + 11 integration and login tests). The whole app has 41 tests and all pass.

---

## Files
| File | What it does |
| --- | --- |
| `BookingManagement.jsx` | Booking dashboard and booking list page |
| `BookingDetails.jsx` | Booking details page with Edit, Assign vehicle and Add note forms |
| `BookingActivity.jsx` | Activity Log page (all changes, newest first) |
| `Booking.css` | Styles for my booking pages and the tabs (class names start with `bk-` so they do not clash with other pages) |
| `bookingData.js` | Sample bookings and their activity, stores, vehicles and drivers, and helpers that show dates ("Today", "Tomorrow" …) |
| `Booking.test.jsx` | 21 automatic tests for my pages |
| `BookingIntegration.test.jsx` | 11 automatic tests that check all booking pages and the login work together |
| `BookingTabs.jsx` | Tab bar that joins the four booking pages |
| `TeamBookingPage.jsx` | Shows a teammate's page inside the team layout with the booking tabs |
| `oditha/` | Oditha's Sprint 2 code (Booking Filters, Search, Approval UI), taken from `main` (small fixes: page title, "New booking" button, unused imports removed) |
| `hansani/` | Hansani's Sprint 2 code (Booking Status, Booking History), taken from the `hansani` branch (small fixes: table width, "New booking" button, unused sidebar/top bar removed) |
| `TESTING.md` | Booking UI testing report |
| `screenshots/` | Pictures used in this README and the testing report |

**Other team files with a small change for the integration**

| File | Change |
| --- | --- |
| `src/App.jsx` | Routes for all booking pages |
| `src/components/layout/AdminLayout.jsx` | Sidebar colour `#153538` |
| `index.html`, `public/icon/favicon.svg` | Tab icon for the app |
| `package.json` | Added `lucide-react` |

## How it is integrated into the team app
- **Routes** added in `src/App.jsx`: `/bookings`, `/bookings/:id`, `/bookings/activity`,
  `/bookings/approvals`, `/bookings/status`, `/bookings/history`
- **Booking tabs:** the booking pages show the same tabs (Dashboard & List, Filters & Approval, Status, History)
- **Teammates' pages:** shown inside the team `AdminLayout` through `TeamBookingPage.jsx`.
  In Hansani's two pages only her own sidebar and top bar were removed, because the team layout already has them.
- **One "New booking" form:** the "New booking" buttons on Oditha's and Hansani's pages open my
  "New booking" form, so every button in the module does the same thing
- **Package:** added `lucide-react` (the icon library Oditha's pages use) to `package.json`
- **Shared data:** the booking list is kept in `App.jsx` and passed to my three pages as props,
  so a new booking, an assigned vehicle or an activity record shows on every one of my pages
- **Sidebar:** the "Bookings" link in `src/components/layout/AdminLayout.jsx` opens this module,
  and it stays highlighted on every booking page

---

## Booking UI Testing
`Booking.test.jsx` checks my pages:
1. All 7 bookings are shown
2. Clicking a summary card filters the table
3. Search by store name works
4. "No bookings found" message when nothing matches
5. Approve changes a pending booking
6. Reject changes a pending booking to "Rejected"
7. Clicking Reject does not open the details page
8. A new booking cannot be saved with empty fields
9. A new booking is added to the top of the table and shows "Tomorrow, 10:00"
10. A new booking cannot be saved with a past date
11. The details page shows the right booking
12. A wrong booking ID shows "Booking not found"
13. Assign vehicle and driver works
14. Editing the pickup date and time works
15. A rejected booking has no "Assign vehicle" button
16. Adding a dispatcher note works
17. The clock icon opens the Activity Log
18. Approving a booking adds a new record at the top of the Activity Log
19. The Activity Log can be filtered by action
20. The Activity Log can be searched by booking ID
21. Clicking an Activity Log record opens that booking

`BookingIntegration.test.jsx` checks that the four booking tabs open my pages, Oditha's page and
Hansani's pages inside the team app, that my Activity Log and Hansani's History stay separate,
that every "New booking" button opens the form, and that a wrong password shows an error (11 tests).

I also tested 47 more cases in the browser on desktop, phone size, the teammates' pages and the whole app
(Home, Login, Live tracking), with no errors in the browser console.
Testing also found one open security issue outside the Booking task (OI-1 – admin pages open without login),
which has been reported to the team.

📄 **Full testing report:** [TESTING.md](TESTING.md) – all test cases, results, bugs fixed and screenshots.

---

## Problems and solutions
| Problem | Solution |
| --- | --- |
| My Sprint 1 pages were plain HTML, but the team app is React | Rebuilt the pages as React components |
| My old pages had their own sidebar and branding | Used the shared `AdminLayout`, so the menu matches the other pages |
| The app setup (router, layout) was only in the sprint3 live tracking branch | Built this module on top of that branch |
| The list page and details page needed the same data | Kept the booking list in `App.jsx` and passed it as props |
| Bug: every dashboard row showed BK-1048 | Each row now shows its own booking |
| The table was squeezed on phone screens | The table scrolls sideways; IDs no longer break into two lines |
| One test picked the header search box instead of the note box | The test now selects the note box (`textarea`) directly |
| Oditha's and Hansani's pages were in different places (`main` and the `hansani` branch) | Copied them into `oditha/` and `hansani/` folders inside the booking module |
| Hansani's pages had their own sidebar, so two sidebars showed | Removed only her sidebar and top bar; the team layout gives them |
| Oditha's pages needed the `lucide-react` icon library, so the build failed | Added `lucide-react` to `package.json` |
| My change log and Hansani's History page both wanted `/bookings/history` | Kept Hansani's page at `/bookings/history` and moved mine to `/bookings/activity` as the "Activity Log" |
| My dashboard and Oditha's page were both called "Booking Management", so it looked like two copies | Renamed Oditha's page title to "Booking Approvals" (only the text, not the design) |
| The teammates' "New booking" buttons only showed a message | They now open my "New booking" form |
| Live tracking was empty without the backend server | Turned on its demo mode with a local `.env` file (`VITE_USE_MOCK=true`) |
| Tests failed after updating to Node.js 26 (`localStorage` problem) | The integration test file gives the app a small in-memory `localStorage` |
| Each part still uses its own sample data | Will be joined when the Booking API is ready in the backend sprints |

---

## Sprint history
| Sprint | Dates | Work | Branch |
| --- | --- | --- | --- |
| 1 | Nov 7–9 | Booking Management Dashboard, Booking List, Booking Details (HTML/CSS/JS) | `booking-management-dashboard/oshani` |
| 2 | Nov 10–13 | Route Visualization, ETA Display, Trip Progress UI (HTML/CSS/JS) | `sprint2/route-vizualization,ETA-display,trip-progress-UI/oshani` |
| 3 | Nov 14–17 | Booking Module Integration (React) + Booking UI Testing | `sprint3/booking-module-integration/oshani` |

## My earlier sprint work
These are my original pages from Sprint 1 and Sprint 2 (HTML, CSS and JavaScript).
The Sprint 1 design is the base of this React module.

### Sprint 1 – Booking Management Dashboard
![Sprint 1 booking dashboard](screenshots/sprint1-booking-dashboard.png)

### Sprint 2 – Route Visualization, ETA Display and Trip Progress UI
Fleet route map with vehicles and stores, vehicle details panel with live speed, ETA and
remaining distance, trip progress bar (Booked → Assigned → Started → In Transit → Arrived)
and an ongoing trips table.

![Sprint 2 live tracking](screenshots/sprint2-live-tracking.png)

---

## Next steps
- **Security (open issue OI-1, reported to the team):** the admin pages (`/bookings`, `/live-tracking` …)
  open without logging in. Add a **protected route** in `App.jsx` that sends users who are not logged in
  to `/login`, and open the admin pages after a correct login. This belongs to the team's
  Authentication / Login work. Details are in [TESTING.md](TESTING.md#61-open-issue).
- Replace the sample data in `bookingData.js` (and Oditha's and Hansani's sample data) with the
  **Booking API** (backend sprint), so all booking pages share one booking list
- Save **who** made each change in the Activity Log after the login is connected
