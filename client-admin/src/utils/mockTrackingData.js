export const stores = [
  { id: "S1", name: "Colombo Central", lat: 6.9271, lng: 79.8612 },
  { id: "S2", name: "Kandy Branch", lat: 7.2906, lng: 80.6337 },
  { id: "S3", name: "Galle Store", lat: 6.0535, lng: 80.221 },
];

const stop = (id) => {
  const s = stores.find((x) => x.id === id);
  return { name: s.name, lat: s.lat, lng: s.lng };
};

const secondsAgo = (s) => new Date(Date.now() - s * 1000).toISOString();

// In demo mode the hook moves each vehicle along the real road of its trip.
// lat/lng here is only the starting point until the road route is loaded.
export const mockVehicles = () => [
  {
    id: "V1", plate: "WP CAB-4821", driver: "Nimal P.", lat: 7.05, lng: 80.15,
    speed: 46, lastUpdate: secondsAgo(20), delayMinutes: 25,
    trip: { id: "TR-210", route: "Colombo ΓåÆ Kandy ΓåÆ Galle", nextStop: "Kandy Branch",
      eta: "11:45 AM", progress: 62, stops: [stop("S1"), stop("S2"), stop("S3")] },
  },
  {
    id: "V2", plate: "WP KB-1190", driver: "Kasun R.", lat: 7.18, lng: 80.35,
    speed: 52, lastUpdate: secondsAgo(25), delayMinutes: 0,
    trip: { id: "TR-214", route: "Colombo ΓåÆ Kandy", nextStop: "Kandy Branch",
      eta: "12:10 PM", progress: 40, stops: [stop("S1"), stop("S2")] },
  },
  {
    id: "V3", plate: "WP LA-3377", driver: "Saman K.", lat: 6.67, lng: 80.43,
    speed: 48, lastUpdate: secondsAgo(15), delayMinutes: 0,
    trip: { id: "TR-216", route: "Kandy ΓåÆ Galle", nextStop: "Galle Store",
      eta: "12:30 PM", progress: 55, stops: [stop("S2"), stop("S3")] },
  },
  {
    // speed 0 + old lastUpdate => "Stale GPS" (stays frozen)
    id: "V4", plate: "WP PD-5602", driver: "Ruwan S.", lat: 6.5, lng: 80.0,
    speed: 0, lastUpdate: secondsAgo(660), delayMinutes: 0,
    trip: { id: "TR-219", route: "Galle ΓåÆ Colombo", nextStop: "Colombo Central",
      eta: "1:05 PM", progress: 20, stops: [stop("S3"), stop("S1")] },
  },
  { id: "V5", plate: "WP NB-2045", driver: "-", lat: 6.9, lng: 79.92, speed: 0,
    lastUpdate: secondsAgo(3600), delayMinutes: 0, trip: null },
];

export const statusStyles = {
  delayed: { label: "Delayed", pill: "bg-[#fbdcdc] text-[#9b1c1c]", dot: "#d64545" },
  ontime: { label: "On time", pill: "bg-[#dff5e8] text-[#0f6b3a]", dot: "#2e9d62" },
  stale: { label: "Stale GPS", pill: "bg-[#fde6d2] text-[#9a4a05]", dot: "#e0a030" },
  idle: { label: "Idle", pill: "bg-[#dcecfa] text-[#0b4f8a]", dot: "#9aa7b0" },
};
