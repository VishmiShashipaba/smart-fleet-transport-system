# Sprint 2 - Route Visualization, ETA Display & Trip Progress UI

**Project:** Smart Fleet and Store Management System
**Student:** Oshani
**Sprint:** 2 (Live Tracking & Core Features)

## Files
- `index.html` - 3 pages: Live Vehicle Tracking, Trip Reports, Notifications & Alerts
- `style.css` - styles based on the Figma designs (dark teal sidebar `#0d272b`)
- `script.js` - page switching, vehicle selection, ETA/progress updates, popup, filters

## How to run
Double-click `index.html` (or use Live Server in VS Code). No installs needed.

## My task parts
1. **Route Visualization** - map with Store A (Colombo Central), Store B (Kandy Hub) and Store C (Galle Fort), a separate coloured route for each vehicle (solid = done, moving dashes = remaining), town checkpoints on every route, vehicle tags placed by trip progress, zoom controls, Map/Satellite/Traffic toggle and status legend.
2. **ETA Display** - Speed, ETA and Remaining distance tiles, updated when a vehicle is selected.
3. **Trip Progress UI** - progress bar with stage steps in the Vehicle Details panel, and a full timeline in the Trip Details popup.

## Interactions
- **Add Route:** click "+ Add Route" on the map, fill the trip details (vehicle, driver, start/end place names, status, progress, ETA, colour), then click the start and end points on the map. The new route, its pins, vehicle tag and a table row are created. Added routes are saved in the browser (localStorage) and can be removed with the ✕ button in the table or "Remove all added routes". This is used because the exact GPS locations of the stores are not available yet.
- Click a vehicle tag on the map or a table row to update details, ETA and progress.
- "View Full Trip Details", "View" and "Resolve" open the Trip Details popup (close with X, Esc or clicking outside).
- Table search and status filter, Trip Reports filters, alert tabs, Mark all as read, Dismiss.

## Tech
Plain HTML, CSS and JavaScript only.
