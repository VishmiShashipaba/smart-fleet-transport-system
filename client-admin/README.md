# Smart Fleet and Store - Store Operations

## Task Allocation - Oditha

### 📅 Sprint 1 (Nov 7 - 9): Booking Management & Vehicle Capacity
**Developer Assignment:** Oditha  
**Role:** Transportation Management UI  
**Deliverables Implemented:**
1. **Vehicle List** (`src/components/VehicleList.jsx`)
2. **Vehicle Details** (`src/components/VehicleDetailsModal.jsx`)
3. **Capacity Validation UI** (`src/components/CapacityValidationView.jsx`)

---

### 📅 Sprint 2 (Nov 10 - 13): Live Tracking & Core Features
**Developer Assignment:** Oditha  
**Role:** Transportation Management UI  
**Deliverables Implemented (Located in `src/sprint2/`):**
1. **Booking Filters** (`src/sprint2/BookingFilters.jsx`)
   - Filter by Status: Awaiting Approval (Pending), Confirmed, Needs Vehicle, In Transit, Rejected.
   - Filter by Store Route: Colombo Central (`STR-01`), Kandy Branch (`STR-02`), Galle Store (`STR-03`).
   - Filter by Schedule Timeframe: Today, Tomorrow, This Week, All Dates.
   - Filter by Priority Tier: Urgent Cold-Chain, High, Normal, Low.
   - Cold-chain only toggle.
2. **Search** (`src/sprint2/BookingManagement.jsx`)
   - Instant search across Booking Reference (`BK-1048`), Origin / Destination Store, Requester Name (`N. Perera`), Assigned Vehicle, and Item Manifest.
   - Quick clear button and active search query tags.
3. **Booking Approval UI** (`src/sprint2/BookingApprovalModal.jsx`)
   - Comprehensive review modal for pending bookings.
   - Itemized cargo manifest inspection (weights, volumes, pallet bays).
   - Vehicle compatibility verification: checks cargo payload against vehicle limit and validates refrigeration unit requirement.
   - Store dock slot and pickup window confirmation.
   - Approval actions:
     - **Approve Booking & Confirm Allocation** (Green): Assigns vehicle, records approval timestamp, logs `approvedBy: 'Oditha'`.
     - **Reject Booking** (Red): With mandatory reason recording.
     - **Request Revision** (Amber): Sends feedback notes to store requester.

---

## 📁 Project Folder Structure

```
Vehicle rent system/
├── src/
│   ├── components/            # Sprint 1 Components
│   │   ├── Header.jsx         # App header with Sprint 1 / Sprint 2 switcher
│   │   ├── VehicleList.jsx    # Fleet overview & KPI cards
│   │   ├── VehicleDetailsModal.jsx
│   │   ├── CapacityValidationView.jsx
│   │   ├── AddVehicleModal.jsx
│   │   └── ValidationReportModal.jsx
│   ├── sprint2/               # 📂 Sprint 2 Dedicated Folder (Oditha)
│   │   ├── BookingManagement.jsx   # Core Sprint 2 Operations Dashboard
│   │   ├── BookingFilters.jsx      # Advanced multi-criteria filters
│   │   ├── BookingApprovalModal.jsx # Review & Approval workflow modal
│   │   └── mockBookingsData.js     # 18 bookings dataset across 3 stores
│   ├── data/
│   │   └── mockData.js        # Sprint 1 Vehicles, Stores & Catalog
│   ├── utils/
│   │   └── capacityCalculator.js # Multi-constraint capacity engine
│   ├── App.jsx                # Root view connecting Sprint 1 & Sprint 2
│   ├── main.jsx
│   └── index.css
├── index.html
├── package.json
└── vite.config.js
```

---

## 🏃 Running the Application
To run the development server:
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

Use the **Sprint Switcher** in the top navigation bar to toggle between:
- **Sprint 2 (Default):** Booking Management, Filters, Search & Approval UI
- **Sprint 1:** Vehicle Fleet, Vehicle Details & Capacity Validation UI
