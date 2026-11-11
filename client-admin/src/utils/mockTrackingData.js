export const kpis = [
  { label: "Vehicles on map", value: "24", note: "Reporting GPS", tone: "text-[#0b4f8a]" },
  { label: "On trip", value: "18", note: "Moving now", tone: "text-[#0f6b3a]" },
  { label: "Delayed", value: "02", note: "Action needed", tone: "text-[#9b1c1c]" },
  { label: "Stale GPS", value: "01", note: "No update > 5 min", tone: "text-[#9a4a05]" },
];

export const stores = [
  { id: "S1", name: "Colombo Central", x: 150, y: 330 },
  { id: "S2", name: "Kandy Branch", x: 400, y: 215 },
  { id: "S3", name: "Galle Store", x: 620, y: 110 },
];

// status: delayed | ontime | stale | idle
export const vehicles = [
  {
    id: "V1", plate: "WP CAB-4821", driver: "Nimal P.", status: "delayed", x: 340, y: 248,
    trip: { id: "TR-210", route: "Colombo → Kandy → Galle", nextStop: "Kandy Branch",
      eta: "11:45 AM", speed: "46 km/h", lastUpdate: "11:02:18 AM", progress: 62, note: "25 min late" },
  },
  {
    id: "V2", plate: "WP KB-1190", driver: "Kasun R.", status: "ontime", x: 260, y: 150,
    trip: { id: "TR-214", route: "Colombo → Kandy", nextStop: "Kandy Branch",
      eta: "12:10 PM", speed: "52 km/h", lastUpdate: "11:02:40 AM", progress: 40 },
  },
  {
    id: "V3", plate: "WP LA-3377", driver: "Saman K.", status: "ontime", x: 540, y: 300,
    trip: { id: "TR-216", route: "Kandy → Galle", nextStop: "Galle Store",
      eta: "12:30 PM", speed: "48 km/h", lastUpdate: "11:02:35 AM", progress: 55 },
  },
  {
    id: "V4", plate: "WP PD-5602", driver: "Ruwan S.", status: "stale", x: 470, y: 85,
    trip: { id: "TR-219", route: "Galle → Colombo", nextStop: "Colombo Central",
      eta: "1:05 PM", speed: "0 km/h", lastUpdate: "10:51:07 AM", progress: 20 },
  },
  { id: "V5", plate: "WP NB-2045", driver: "-", status: "idle", x: 90, y: 215, trip: null },
];

export const statusStyles = {
  delayed: { label: "Delayed", pill: "bg-[#fbdcdc] text-[#9b1c1c]", dot: "#d64545" },
  ontime: { label: "On time", pill: "bg-[#dff5e8] text-[#0f6b3a]", dot: "#2e9d62" },
  stale: { label: "Stale GPS", pill: "bg-[#fde6d2] text-[#9a4a05]", dot: "#d64545" },
  idle: { label: "Idle", pill: "bg-[#dcecfa] text-[#0b4f8a]", dot: "#9aa7b0" },
};
