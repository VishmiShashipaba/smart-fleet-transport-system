# Smart Fleet and Store Transportation Management System

## Frontend UI - Sprint 1

**Student:** Oshani
**Task:** Booking Management Dashboard, Booking List, Booking Details

---

## About this task
This is my part of the frontend for the Smart Fleet and Store Transportation Management System.
The system is used to send goods between three stores: Colombo Central, Kandy Branch and Galle Store.
I built the screens from the Figma designs using plain HTML, CSS and JavaScript.

---

## Pages

### 1. Booking Management Dashboard
- Four summary cards: Total bookings, Awaiting approval, Confirmed and Unassigned.
- Clicking a card shows only the bookings with that status.
- `+ New booking` button opens a popup form to add a new booking.

### 2. Booking List (Booking Status & Tracking)
- Table with all bookings, their vehicle and status.
- Search box and status cards to find bookings quickly.
- Live Trip Update box at the bottom shows where the vehicle is now.

### 3. Booking Details
- Opens when a booking row is clicked.
- Shows the route, pickup time, cargo, requester, assigned vehicle and driver, booking timeline and dispatcher note.
- `Edit booking`, `Assign vehicle` and `+ Add a note` buttons work with popup forms.

---

## Files
| File | What it does |
| --- | --- |
| `index.html` | Page structure (sidebar, 3 pages and popup forms) |
| `style.css` | Colours, layout and design from Figma |
| `script.js` | Page switching, search, filter and popup forms |

---

## How to run
1. Open this folder in VS Code.
2. Right click `index.html` and choose **Open with Live Server**.
   (You can also double click `index.html` to open it in a browser.)
