// Sample data for the Booking pages.
// Later this will come from the backend (Booking API).

export const stores = ["Colombo Central", "Kandy Branch", "Galle Store"];

export const vehicles = ["WP CAB 4821", "WP DAC 9920", "CP NB 3314", "SP ND 7740"];

export const drivers = ["S. Kumara", "M. Perera", "K. Silva"];

// ---------- Date helpers ----------

// Writes a date like "2026-11-17" (the format the calendar input uses)
function toDateText(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return year + "-" + month + "-" + day;
}

// Today's date as "2026-11-17".
// "daysFromToday" = 0 gives today, 1 gives tomorrow, -1 gives yesterday, and so on.
export function dateText(daysFromToday = 0) {
  const date = new Date();
  date.setDate(date.getDate() + daysFromToday);
  return toDateText(date);
}

// Shows the pickup date and time in an easy way:
// "Today, 09:30", "Tomorrow, 10:00" or "Thu, 20 Nov, 10:00"
export function pickupText(booking) {
  if (booking.pickupDate === dateText(0)) {
    return "Today, " + booking.pickupTime;
  }
  if (booking.pickupDate === dateText(1)) {
    return "Tomorrow, " + booking.pickupTime;
  }
  // Add "T00:00" so the browser reads it as a local date (not UTC)
  const date = new Date(booking.pickupDate + "T00:00");
  const dayName = date.toLocaleDateString("en-GB", { weekday: "short" });
  const dayAndMonth = date.toLocaleDateString("en-GB", { day: "numeric", month: "short" });
  return dayName + ", " + dayAndMonth + ", " + booking.pickupTime;
}

// ---------- History helpers ----------
// Every booking keeps a "history" list. Each record looks like:
// { time: "2026-11-17T09:30:00.000Z", action: "Approved", detail: "Status changed to Confirmed" }

// Makes one history record. If no time is given, it uses the time right now.
export function historyEntry(action, detail, time) {
  return {
    time: time || new Date().toISOString(),
    action: action,
    detail: detail,
  };
}

// Shows a history time in an easy way: "Today, 09:30", "Yesterday, 16:10" or "15 Nov, 11:00"
export function historyTimeText(time) {
  const date = new Date(time);
  const hours = String(date.getHours()).padStart(2, "0");
  const minutes = String(date.getMinutes()).padStart(2, "0");
  const clock = hours + ":" + minutes;

  // Make the date part like "2026-11-17" so we can compare it with dateText()
  const day = toDateText(date);

  if (day === dateText(0)) {
    return "Today, " + clock;
  }
  if (day === dateText(-1)) {
    return "Yesterday, " + clock;
  }
  return date.toLocaleDateString("en-GB", { day: "numeric", month: "short" }) + ", " + clock;
}

// A time some minutes before now, e.g. minutesAgo(30), used for the sample history.
// (We use "minutes ago" so the sample records are always in the past, at any time of day.)
function minutesAgo(minutes) {
  return new Date(Date.now() - minutes * 60 * 1000).toISOString();
}

// Status can be: Pending, Confirmed, In transit, Needs vehicle, Rejected
// All sample bookings are for today, so the pickup date is today's date.
const bookingList = [
  {
    id: "BK-1048",
    from: "Colombo Central",
    to: "Kandy Branch",
    requestedBy: "N. Perera",
    pickupDate: dateText(0),
    pickupTime: "08:30",
    vehicle: "WP CAB 4821",
    driver: "S. Kumara",
    status: "Confirmed",
    cargo: "8 sealed supply boxes",
    weight: "450 kg",
    notes: ["Driver confirmed the pickup."],
  },
  {
    id: "BK-1047",
    from: "Galle Store",
    to: "Colombo Central",
    requestedBy: "M. Fernando",
    pickupDate: dateText(0),
    pickupTime: "09:15",
    vehicle: "",
    driver: "",
    status: "Pending",
    cargo: "12 cartons of packaging",
    weight: "380 kg",
    notes: [],
  },
  {
    id: "BK-1046",
    from: "Kandy Branch",
    to: "Colombo Central",
    requestedBy: "A. Jayasinghe",
    pickupDate: dateText(0),
    pickupTime: "10:00",
    vehicle: "WP CAA 1942",
    driver: "M. Perera",
    status: "In transit",
    cargo: "20 crates of finished goods",
    weight: "1,050 kg",
    notes: ["Vehicle passed Warakapola."],
  },
  {
    id: "BK-1045",
    from: "Colombo Central",
    to: "Galle Store",
    requestedBy: "D. Wijesinghe",
    pickupDate: dateText(0),
    pickupTime: "11:30",
    vehicle: "",
    driver: "",
    status: "Needs vehicle",
    cargo: "6 boxes of spare parts",
    weight: "620 kg",
    notes: [],
  },
  {
    id: "BK-1044",
    from: "Galle Store",
    to: "Kandy Branch",
    requestedBy: "K. De Silva",
    pickupDate: dateText(0),
    pickupTime: "13:00",
    vehicle: "WP CBF 5602",
    driver: "K. Silva",
    status: "Confirmed",
    cargo: "Raw material bags",
    weight: "900 kg",
    notes: [],
  },
  {
    id: "BK-1043",
    from: "Kandy Branch",
    to: "Galle Store",
    requestedBy: "T. Peris",
    pickupDate: dateText(0),
    pickupTime: "14:15",
    vehicle: "WP CAB 1820",
    driver: "S. Kumara",
    status: "Confirmed",
    cargo: "Office supplies",
    weight: "210 kg",
    notes: [],
  },
  {
    id: "BK-1042",
    from: "Colombo Central",
    to: "Kandy Branch",
    requestedBy: "R. Senanayake",
    pickupDate: dateText(0),
    pickupTime: "15:00",
    vehicle: "",
    driver: "",
    status: "Pending",
    cargo: "Tools and equipment",
    weight: "540 kg",
    notes: [],
  },
];

// What already happened to the sample bookings earlier today
const sampleHistory = {
  "BK-1048": [
    historyEntry("Created", "Requested by N. Perera", minutesAgo(60)),
    historyEntry("Approved", "Status changed to Confirmed", minutesAgo(45)),
    historyEntry("Vehicle assigned", "WP CAB 4821 with driver S. Kumara", minutesAgo(44)),
    historyEntry("Note added", "Driver confirmed the pickup.", minutesAgo(30)),
  ],
  "BK-1047": [historyEntry("Created", "Requested by M. Fernando", minutesAgo(35))],
  "BK-1046": [
    historyEntry("Created", "Requested by A. Jayasinghe", minutesAgo(80)),
    historyEntry("Approved", "Status changed to Confirmed", minutesAgo(65)),
    historyEntry("Vehicle assigned", "WP CAA 1942 with driver M. Perera", minutesAgo(64)),
    historyEntry("Note added", "Vehicle passed Warakapola.", minutesAgo(10)),
  ],
  "BK-1045": [
    historyEntry("Created", "Requested by D. Wijesinghe", minutesAgo(70)),
    historyEntry("Approved", "Status changed to Needs vehicle", minutesAgo(50)),
  ],
  "BK-1044": [
    historyEntry("Created", "Requested by K. De Silva", minutesAgo(75)),
    historyEntry("Approved", "Status changed to Confirmed", minutesAgo(55)),
    historyEntry("Vehicle assigned", "WP CBF 5602 with driver K. Silva", minutesAgo(54)),
  ],
  "BK-1043": [
    historyEntry("Created", "Requested by T. Peris", minutesAgo(90)),
    historyEntry("Approved", "Status changed to Confirmed", minutesAgo(72)),
    historyEntry("Vehicle assigned", "WP CAB 1820 with driver S. Kumara", minutesAgo(71)),
  ],
  "BK-1042": [historyEntry("Created", "Requested by R. Senanayake", minutesAgo(25))],
};

// The sample bookings used by the app: each booking with its own history list
export const sampleBookings = bookingList.map(function (booking) {
  return { ...booking, history: sampleHistory[booking.id] };
});

// Makes a class name for the status badge, e.g. "In transit" -> "status in-transit"
export function statusClass(status) {
  return "status " + status.toLowerCase().replace(" ", "-");
}
