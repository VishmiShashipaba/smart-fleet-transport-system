# Booking UI Testing Report

**Project:** Smart Fleet and Store Transportation Management System – Admin Portal
**Module:** Booking module – my pages (Dashboard, List, Details, Activity Log) integrated with Oditha's (Filters, Search, Approval) and Hansani's (Status, History)
**Tested by:** Oshani
**Sprint 3 task:** Booking UI Testing (Nov 14–17)

---

## 1. Summary

| | Result |
| --- | --- |
| Automatic tests – my pages (`Booking.test.jsx`) | **21 / 21 passed** |
| Automatic tests – integration and login (`BookingIntegration.test.jsx`) | **11 / 11 passed** |
| All automatic tests in the team app | **41 / 41 passed** |
| Browser tests – my pages on desktop | **22 / 22 passed** |
| Browser tests – my pages on a phone | **7 / 7 passed** |
| Browser tests – teammates' pages inside the module | **7 / 7 passed** |
| Browser tests – whole app (Home, Login, Live tracking) | **11 / 11 passed** |
| JavaScript errors in the browser console | **None** |
| Bugs found and fixed | **15** |
| Open issues (outside the Booking task, reported to the team) | **1** – security (see section 6.1) |
| Unused code left in the booking module | **None** (cleaned up – see section 7) |

Every page of the admin app works: Home → Login → Booking module (all tabs) → Booking Details → Activity Log → Live tracking.

---

## 2. What I tested

- **Booking Management page** (`/bookings`) – summary cards, search, status filter,
  booking table, Approve and Reject buttons, "New booking" form with a calendar for
  the pickup date, live trip box
- **Booking Details page** (`/bookings/:id`) – booking info, Edit booking,
  Assign vehicle, Add a note, "Booking not found" message
- **Booking Activity Log page** (`/bookings/activity`) – clock icon link, records for every
  change, newest first, search, action filter, opening a booking from a record
- **Module integration** – the booking tabs, and Oditha's and Hansani's pages
  working inside the team app (`/bookings/approvals`, `/bookings/status`, `/bookings/history`)
- **Whole app** – Home page, Login (right and wrong password), the teammates'
  "New booking" buttons, and Live tracking (demo mode)

Not tested: the backend, because the Booking API is not ready yet (see section 9).

---

## 3. Tools and setup

| Tool | Used for |
| --- | --- |
| Vitest 2.1.9 | Running the automatic tests |
| React Testing Library | Opening the pages and clicking buttons inside the tests |
| jsdom | A fake browser for the automatic tests |
| Google Chrome 157 | Browser testing |
| Node.js 26 | Running the app and the tests |

**Screen sizes:** desktop 1440 × 900, phone 375 × 812 and 390 × 844

**How to run the automatic tests** (inside the `client-admin` folder):

```bash
npm install   # only the first time
npm test
```

**Login for testing:** `admin@smartfleet.com` / `admin123` (demo account)

---

## 4. Automatic tests

### 4.1 How a test works

Each test opens a page, does what a user would do, and then checks the screen.
Here is one of my tests with comments:

```jsx
it("adds a new booking to the top of the table", () => {
  // 1. Open the Booking Management page
  openPage("/bookings");

  // 2. Open the "New booking" popup
  fireEvent.click(screen.getByText("+ New booking"));

  // 3. Fill the form like a user would (pickup date = tomorrow)
  fireEvent.change(screen.getByPlaceholderText("e.g. N. Perera"), { target: { value: "S. Fernando" } });
  fireEvent.change(screen.getByLabelText("Pickup date"), { target: { value: dateText(1) } });
  fireEvent.change(screen.getByLabelText("Pickup time"), { target: { value: "10:00" } });

  // 4. Save it
  fireEvent.click(screen.getByText("Save booking"));

  // 5. Check: the new booking has the next ID, the table now has 8 rows,
  //    and the date is shown as "Tomorrow, 10:00"
  expect(screen.getByText("BK-1049")).toBeTruthy();
  expect(countRows()).toBe(8);
  expect(screen.getByText("Tomorrow, 10:00")).toBeTruthy();
});
```

`openPage()` and `countRows()` are small helper functions at the top of the test file.
`openPage()` uses a small copy of `App.jsx`, so the tests use the same shared booking list as the real app.
`dateText(1)` comes from `bookingData.js` and gives tomorrow's date (e.g. "2026-11-18"), so the test works on any day.

### 4.2 My pages (`Booking.test.jsx`)

**Booking Management page**

| ID | Test | Expected result | Result |
| --- | --- | --- | --- |
| T1 | Open the page | All 7 sample bookings are shown | ✅ Pass |
| T2 | Click the "Awaiting approval" card | Only the 2 Pending bookings are shown | ✅ Pass |
| T3 | Search "Galle" | Only the 4 Galle bookings are shown | ✅ Pass |
| T4 | Search "xyz" | "No bookings found" message is shown | ✅ Pass |
| T5 | Click Approve on a pending booking | Only 1 Approve button is left | ✅ Pass |
| T6 | Click Reject on a pending booking | Status changes to "Rejected" and only 1 Reject button is left | ✅ Pass |
| T7 | Click Reject | Stays on the list page (the row click does not open details) | ✅ Pass |
| T8 | Save a new booking with empty fields | Error message is shown, nothing is saved | ✅ Pass |
| T9 | Save a filled new booking for tomorrow | BK-1049 is added, the table has 8 rows and it shows "Tomorrow, 10:00" | ✅ Pass |
| T10 | Save a new booking with yesterday's date | Error "Pickup date cannot be in the past.", nothing is saved | ✅ Pass |

**Booking Details page**

| ID | Test | Expected result | Result |
| --- | --- | --- | --- |
| T11 | Open `/bookings/BK-1048` | Details of BK-1048 are shown | ✅ Pass |
| T12 | Open `/bookings/BK-9999` | "Booking not found" message is shown | ✅ Pass |
| T13 | Assign a vehicle and driver | A note "Vehicle WP CAB 4821 and driver S. Kumara assigned." is added | ✅ Pass |
| T14 | Edit the pickup date and time | The page shows "Tomorrow, 17:45" | ✅ Pass |
| T15 | Open a rejected booking | There is no "Assign vehicle" button | ✅ Pass |
| T16 | Add a dispatcher note | The new note is shown in the notes box | ✅ Pass |

**Booking Activity Log page**

| ID | Test | Expected result | Result |
| --- | --- | --- | --- |
| T17 | Click the clock icon on the Booking Management page | Activity Log opens with all 18 sample records for 7 bookings | ✅ Pass |
| T18 | Approve BK-1047, then open the Activity Log | The top record is BK-1047 "Approved – Status changed to Needs vehicle" | ✅ Pass |
| T19 | Reject BK-1047, then filter the Activity Log by "Rejected" | Only 1 record is shown (BK-1047) | ✅ Pass |
| T20 | Search the Activity Log for "BK-1046" | Only the 4 records of BK-1046 are shown | ✅ Pass |
| T21 | Click a BK-1043 record | The details page of BK-1043 opens | ✅ Pass |

### 4.3 Integration, Login and Home (`BookingIntegration.test.jsx`)

These tests open the **real team app** (`App.jsx` with the login provider, like `main.jsx`).

| ID | Test | Expected result | Result |
| --- | --- | --- | --- |
| I1 | Open the dashboard | The four booking tabs are shown | ✅ Pass |
| I2 | Click the "Filters & Approval" tab | Oditha's page opens | ✅ Pass |
| I3 | Click the "Status" tab | Hansani's Booking Status page opens | ✅ Pass |
| I4 | Click the "History" tab | Hansani's Booking History page opens | ✅ Pass |
| I5 | Open a teammate's page | The team sidebar is still there | ✅ Pass |
| I6 | Click "Dashboard & List" on a teammate's page | Goes back to my dashboard | ✅ Pass |
| I7 | Click the clock icon | My Activity Log opens, and the tabs are still there | ✅ Pass |
| I8 | Open the History tab | It is Hansani's page, not my Activity Log | ✅ Pass |
| I9 | Click "+ New booking" on Hansani's Status page | My "New booking" form opens | ✅ Pass |
| I10 | Click "New booking" on Oditha's page | My "New booking" form opens | ✅ Pass |
| I11 | Log in with a wrong password | "Invalid email or password" is shown | ✅ Pass |

### 4.4 Test output

```
 ✓ Booking Management page > shows all 7 bookings
 ✓ Booking Management page > filters the table when a summary card is clicked
 ✓ Booking Management page > searches by store name
 ✓ Booking Management page > shows a message when nothing is found
 ✓ Booking Management page > approves a pending booking
 ✓ Booking Management page > rejects a pending booking
 ✓ Booking Management page > does not open the details page when Reject is clicked
 ✓ Booking Management page > does not save a new booking with empty fields
 ✓ Booking Management page > adds a new booking to the top of the table
 ✓ Booking Management page > does not save a new booking with a past date
 ✓ Booking Details page > shows the details of the booking in the address
 ✓ Booking Details page > shows a message for a wrong booking ID
 ✓ Booking Details page > assigns a vehicle and driver
 ✓ Booking Details page > edits the pickup date and time
 ✓ Booking Details page > hides Assign vehicle for a rejected booking
 ✓ Booking Details page > adds a dispatcher note
 ✓ Booking Activity Log page > opens from the clock icon on the Booking Management page
 ✓ Booking Activity Log page > adds a record when a booking is approved
 ✓ Booking Activity Log page > filters the records by action
 ✓ Booking Activity Log page > searches the records by booking ID
 ✓ Booking Activity Log page > opens the booking when a record is clicked
 ✓ Booking module integration > shows the booking tabs on the dashboard page
 ✓ Booking module integration > opens Oditha's Filters & Approval page from the tabs
 ✓ Booking module integration > opens Hansani's Booking Status page from the tabs
 ✓ Booking module integration > opens Hansani's Booking History page from the tabs
 ✓ Booking module integration > keeps the team sidebar on the teammates' pages
 ✓ Booking module integration > goes back to the dashboard from a teammate's page
 ✓ Booking module integration > opens my Activity Log from the clock icon, with the tabs on top
 ✓ Booking module integration > keeps my Activity Log and Hansani's History as two different pages
 ✓ Booking module integration > opens my New booking form from Hansani's New booking button
 ✓ Booking module integration > opens my New booking form from Oditha's New booking button
 ✓ Login and Home page > shows an error for a wrong password

 Test Files  5 passed (5)        ← whole team app (my 2 files + 3 files from the team)
      Tests  41 passed (41)
```

---

## 5. Browser tests

These were done in Google Chrome with the app running (`npm run dev`).
They check things the automatic tests do not cover, like moving between pages,
popups, phone size and the browser console.

### 5.1 My pages – desktop (1440 × 900)

| ID | Test | Expected result | Result |
| --- | --- | --- | --- |
| B1 | Click "Bookings" in the sidebar from the Live tracking page | Booking Management page opens | ✅ Pass |
| B2 | Click the BK-1046 row in the table | Details page of BK-1046 opens | ✅ Pass |
| B3 | Click "← Back to bookings" | Goes back to the booking list | ✅ Pass |
| B4 | Click the "View" button of BK-1048 | Details page of BK-1048 opens | ✅ Pass |
| B5 | Choose "In transit" in the status dropdown | Only 1 booking is shown | ✅ Pass |
| B6 | New booking with the same pickup and destination store | Error "Pickup store and destination store must be different." | ✅ Pass |
| B7 | Click "Cancel" in the popup | Popup closes | ✅ Pass |
| B8 | Click outside the popup | Popup closes | ✅ Pass |
| B9 | Approve BK-1047 (no vehicle) | Status becomes "Needs vehicle" | ✅ Pass |
| B10 | Look at the summary cards after B9 | Awaiting approval 01, Unassigned 02 | ✅ Pass |
| B11 | Edit BK-1043 and change the pickup date to tomorrow and time to 17:45 | "Tomorrow, 17:45" is shown | ✅ Pass |
| B12 | Edit booking with destination = pickup store | Error "Destination cannot be the same as the pickup store." | ✅ Pass |
| B13 | Click "Add note" with an empty note | Error "Please write a note first." | ✅ Pass |
| B14 | Assign a vehicle to BK-1045, then go back to the list | List shows WP CAB 4821 and "Confirmed" (shared data works) | ✅ Pass |
| B15 | Look at the "Live trip update" box | Shows the in-transit booking BK-1046 | ✅ Pass |
| B16 | Click Reject on BK-1047 | Grey "Rejected" badge, and the buttons change to "View" | ✅ Pass |
| B17 | Open the rejected BK-1047 | No "Assign vehicle" button, and the timeline shows "Rejected" | ✅ Pass |
| B18 | Open the "New booking" calendar | It starts at today, and past days cannot be picked | ✅ Pass |
| B19 | Save a new booking with yesterday's date | Error "Pickup date cannot be in the past." | ✅ Pass |
| B20 | Click the clock icon next to "+ New booking" | Activity Log opens, with the booking tabs on top | ✅ Pass |
| B21 | Reject BK-1047, assign a vehicle to BK-1045 and edit its time, then open the Activity Log | The 3 new records are at the top, newest first, with the right details | ✅ Pass |
| B22 | Look at the sidebar and tabs on the Activity Log | "Bookings" is still highlighted in the sidebar | ✅ Pass |

### 5.2 My pages – phone (375 × 812)

| ID | Test | Expected result | Result |
| --- | --- | --- | --- |
| P1 | Open the booking list | The page does not scroll sideways | ✅ Pass |
| P2 | Look at the booking table | The table scrolls sideways inside its own box | ✅ Pass |
| P3 | Look at the booking IDs | IDs stay on one line (not broken in two) | ✅ Pass |
| P4 | Open the "New booking" popup | The popup fits inside the screen | ✅ Pass |
| P5 | Open a booking details page | The page fits the screen | ✅ Pass |
| P6 | Open the Activity Log | The page does not scroll sideways | ✅ Pass |
| P7 | Look at the clock icon and "+ New booking" | Both buttons fit on the screen | ✅ Pass |

![Booking list on a phone](screenshots/phone-booking-list.png)

### 5.3 Teammates' pages inside the module

| ID | Test | Expected result | Result |
| --- | --- | --- | --- |
| TP1 | Click the "Filters & Approval" tab | Oditha's page opens inside the team layout | ✅ Pass |
| TP2 | Click "Review & Approve" | Oditha's approval popup opens | ✅ Pass |
| TP3 | Click "Filters" | Oditha's "Advanced Booking Filters" panel opens | ✅ Pass |
| TP4 | Click the "Status" tab and change BK-1047 to "Confirmed" | Hansani's page opens and the status badge changes | ✅ Pass |
| TP5 | Click the "History" tab | Hansani's Booking History page opens (not my Activity Log) | ✅ Pass |
| TP6 | Click "Dashboard & List" | Goes back to my dashboard | ✅ Pass |
| TP7 | Open all five booking pages on a phone (390 px) | Tabs and pages fit the screen, no sideways scroll | ✅ Pass |

![Oditha's page inside the module](screenshots/integration-oditha-approval.png)

### 5.4 Whole app – Home, Login, Live tracking

| ID | Test | Expected result | Result |
| --- | --- | --- | --- |
| A1 | Open the app (`/`) | Home page opens | ✅ Pass |
| A2 | Click "Features" on the Home page | The features panel opens | ✅ Pass |
| A3 | Click "Log in" on the Home page | Login page opens | ✅ Pass |
| A4 | Click "Sign in" with empty fields | Error "Email and password are required" | ✅ Pass |
| A5 | Sign in with a wrong password | Error "Invalid email or password" | ✅ Pass |
| A6 | Sign in with `admin@smartfleet.com` / `admin123` | Login works and the app goes back to the Home page | ✅ Pass |
| A7 | Click "+ New booking" on Hansani's Status page | My "New booking" form opens | ✅ Pass |
| A8 | Refresh the page after A7 | The form does not open again by itself | ✅ Pass |
| A9 | Click "New booking" on Oditha's page | My "New booking" form opens | ✅ Pass |
| A10 | Open Live tracking (demo mode) | Vehicles are shown on the map | ✅ Pass |
| A11 | Click the "On trip" filter on Live tracking | The vehicle list changes | ✅ Pass |

![Home page](screenshots/app-home.png)

![Live tracking in demo mode](screenshots/app-live-tracking.png)

### 5.5 Browser console

I opened every page and clicked every button while watching the browser console.
There are **no errors** on any page. (The old `favicon.ico` 404 is fixed – see bug 14.)

---

## 6. Bugs found and fixed

| # | Bug | How I found it | Fix | Status |
| --- | --- | --- | --- | --- |
| 1 | Every row in the dashboard showed BK-1048 | Browser testing | Each row now uses its own booking data | ✅ Fixed |
| 2 | The table was squeezed on phone screens and IDs broke into two lines | Phone size testing | The table scrolls sideways and IDs do not wrap | ✅ Fixed |
| 3 | One test selected the header search box instead of the note box | Test failed | The test now selects the `textarea` directly | ✅ Fixed |
| 4 | The app showed a white screen | Opened `index.html` without `npm install` / `npm run dev` | Run `npm install` and `npm run dev` in `client-admin` (added to the README) | ✅ Fixed |
| 5 | Sidebar was blue, not the project colour | Compared with the design | Changed the sidebar to the theme colour `#153538` | ✅ Fixed |
| 6 | Hansani's pages showed two sidebars | Browser testing after integration | Removed her own sidebar and top bar; the team layout gives them | ✅ Fixed |
| 7 | Build failed: `lucide-react` not found | `npm run build` after adding Oditha's code | Added `lucide-react` to `package.json` | ✅ Fixed |
| 8 | My change log and Hansani's History page both used `/bookings/history` | Joining both versions of the module | Kept Hansani's page at `/bookings/history`; mine became the Activity Log at `/bookings/activity` | ✅ Fixed |
| 9 | Oditha's button showed "+ + New booking" (two plus signs) | Browser testing after integration | Removed the extra "+" from the button text (the icon already shows it) | ✅ Fixed |
| 10 | The "Update status" column on Hansani's Status page was cut off on desktop | Browser testing after integration | Made the table a little narrower (1100 px → 1000 px) so it fits the box | ✅ Fixed |
| 11 | My dashboard and Oditha's page were both called "Booking Management" | Browser testing after integration | Renamed Oditha's page title to "Booking Approvals" (text only) | ✅ Fixed |
| 12 | Hansani's "+ New booking" only showed a popup "Connect this button to your Create Booking page." | Clicking every button | It now opens my "New booking" form | ✅ Fixed |
| 13 | Oditha's "New booking" only showed a message | Clicking every button | It now opens my "New booking" form | ✅ Fixed |
| 14 | Live tracking showed no vehicles and its buttons did nothing, because the backend server is not running; the console also showed a `favicon.ico` 404 | Clicking every button and watching the console | Turned on the Live tracking demo mode in a local `.env` file (`VITE_USE_MOCK=true`), and added a tab icon (`public/icon/favicon.svg`) | ✅ Fixed |
| 15 | After updating to Node.js 26, the login tests failed: "Cannot read properties of undefined (reading 'clear')" | `npm test` | Node.js 26 has its own `localStorage` that does not work in tests, so the test file now gives the app a small in-memory `localStorage` | ✅ Fixed |

### 6.1 Open issue

This issue was found during Booking UI testing. It is not fixed in this task, because it belongs to the
team's login and authentication work, so it has been reported to the team.

| ID | Issue | Severity | Status |
| --- | --- | --- | --- |
| OI-1 | **Admin pages can be opened without logging in** | High (security) | 🔴 Open – reported to the team |

**Steps to reproduce**
1. Open a new browser window (not logged in).
2. Go to `http://localhost:5173/bookings`.

**Expected result:** the app sends the user to the Login page.

**Actual result:** the Booking dashboard opens, with the Approve and Reject buttons. The same happens for
`/bookings/BK-1048`, `/bookings/approvals` and `/live-tracking`. Also, after a correct login the app goes
back to the Home page, which has no link to the admin pages.

**Why it matters:** the Booking module is for admins only. Without a login check, anyone who knows the
address can approve, reject or edit bookings.

**Recommendation**
- Add a **protected route** in `App.jsx`: if the user is not logged in, send them to `/login`.
- After a correct login, open the admin pages (for example `/bookings`).
- Owner: the team's Authentication work (Sprint 2 – Yasith) and Login UI (Vishmi).

---

## 7. Code clean-up

Before finishing, I checked every file in the booking module for code that is not used
(imports, functions and CSS classes) and removed it. I did not change how any page works.

| File | What I removed or tidied |
| --- | --- |
| `bookingData.js` | The code that writes a date like "2026-11-17" was written twice – now it is one small function (`toDateText`) |
| `TeamBookingPage.jsx` | An extra `Booking.css` import (`BookingTabs` already loads it) |
| `BookingManagement.jsx`, `BookingActivity.jsx` | Updated a few comments so they match the code |
| `hansani/BookingShared.jsx` | Hansani's old sidebar and top bar (about 100 lines) – not used any more, because the team layout gives them |
| `hansani/BookingStatus.jsx`, `hansani/BookingHistory.jsx` | The unused `React` import |
| `oditha/BookingManagement.jsx` | Unused imports: `React`, 5 icons, `SPRINT2_STORES` |
| `oditha/BookingApprovalModal.jsx` | Unused imports: `React`, 5 icons |
| `oditha/BookingFilters.jsx` | Unused imports: `React`, 3 icons |

**After the clean-up** I ran everything again: all 41 automatic tests and all 47 browser tests
still pass, `npm run build` has no errors, and a check for unused code finds nothing.

**Comments:** every file I wrote starts with a short note (what the page is, who made it)
and has simple English comments above each part, for example:

```js
// ---------- Reject button ----------
// The booking is not accepted, so its status becomes Rejected
function rejectBooking(id) {
  const updatedList = bookings.map(function (booking) {
    if (booking.id === id) {
      // Save what happened in the booking history
      const record = historyEntry("Rejected", "Status changed to Rejected");
      return { ...booking, status: "Rejected", history: [...booking.history, record] };
    }
    return booking;
  });
  setBookings(updatedList);
}
```

---

## 8. Integration check

My Sprint 1 and Sprint 2 pages were made with HTML, CSS and JavaScript.
The team app uses React, so in Sprint 3 I rebuilt them as React components.

| Before (Sprint 1 – HTML/CSS/JS) | After (Sprint 3 – React) |
| --- | --- |
| ![Sprint 1](screenshots/sprint1-booking-dashboard.png) | ![Sprint 3](screenshots/booking-list.png) |

| Check | Result |
| --- | --- |
| Routes `/bookings` and `/bookings/:id` work in the team app | ✅ |
| Pages use the shared `AdminLayout` (same sidebar and top bar as other pages) | ✅ |
| Booking list is kept in `App.jsx` and shared by my three pages | ✅ |
| CSS class names start with `bk-` so they do not clash with other pages | ✅ |
| Oditha's page works at `/bookings/approvals` | ✅ |
| Hansani's pages work at `/bookings/status` and `/bookings/history` | ✅ |
| My Activity Log works at `/bookings/activity` | ✅ |
| The booking tabs link all four booking pages | ✅ |
| Every "New booking" button in the module opens the same form | ✅ |
| The sidebar keeps "Bookings" highlighted on every booking page | ✅ |
| `npm run build` finishes with no errors | ✅ |
| All 41 tests in the team app pass | ✅ |

---

## 9. Limitations and next steps

- **Each part has its own sample data.** My pages, Oditha's page and Hansani's pages
  each use their own sample bookings, so a change on one page does not show on the others yet.
  They will share one booking list when the Booking API is ready.
- **No backend yet.** Bookings come from `bookingData.js`, so new bookings and new
  activity records are lost when the page is refreshed. This will be fixed when the
  Booking API is ready.
- **Live tracking demo mode** needs a `.env` file with `VITE_USE_MOCK=true` in `client-admin`.
  This file stays on each laptop and is not uploaded to GitHub. Without it, Live tracking
  waits for the backend server.
- **Login** uses a demo account (`admin@smartfleet.com` / `admin123`) until the backend login is ready.
  After login the app goes back to the Home page (this is the team's Login page, not part of the
  Booking task). To reach the booking pages, open `/bookings` or click "Bookings" in the sidebar.
  The admin pages also open without logging in – see open issue **OI-1** in section 6.1.
- The Activity Log does not save **who** made each change yet. This can be added after the real login is connected.
- The calendar blocks past **days**, but if you pick today you can still choose a time
  that has already passed (for example 08:00 in the afternoon). This can be checked later.
- The calendar looks a little different in each browser, because it is the browser's own date picker.
- Some vehicles in the sample bookings (for example WP CAA 1942) are not in the
  "Assign vehicle" list. This is only sample data and will come from the Vehicle API later.

---

## 10. Conclusion

All 41 automatic tests and all 47 browser tests passed, and there are no errors in the
browser console. I found 15 bugs during Sprint 3 and fixed all of them.

I also added three improvements: a **Reject** button for pending bookings, a **calendar**
for the pickup date, and an **Activity Log** that shows every change with its time.
Finally, I removed all unused code, so the module is clean and easy to read.

The Booking module (my pages, Oditha's page and Hansani's pages) works inside the team app,
together with Home, Login and Live tracking, on both desktop and phone.
It is ready for the Final UI Integration.

Testing also found one security issue outside the Booking task (**OI-1**: the admin pages open
without logging in). It has been reported to the team with a recommended fix (a protected route).
