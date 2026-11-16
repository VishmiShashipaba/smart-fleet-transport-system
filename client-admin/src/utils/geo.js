// Small geo helpers (no libraries). All points are [lat, lng].
const R = 6371; // earth radius (km)
const rad = (d) => (d * Math.PI) / 180;

export const haversineKm = (a, b) => {
  const dLat = rad(b[0] - a[0]);
  const dLng = rad(b[1] - a[1]);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(rad(a[0])) * Math.cos(rad(b[0])) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
};

// path = { points, cum (km from start at every point), totalKm }
export const buildPath = (points) => {
  const cum = [0];
  for (let i = 1; i < points.length; i++) {
    cum.push(cum[i - 1] + haversineKm(points[i - 1], points[i]));
  }
  return { points, cum, totalKm: cum[cum.length - 1] || 0 };
};

// Point that is `km` kilometres along the path
export const pointAt = (path, km) => {
  const { points, cum, totalKm } = path;
  if (points.length < 2) return points[0];
  const d = Math.max(0, Math.min(km, totalKm));
  let lo = 0;
  let hi = cum.length - 1;
  while (lo < hi - 1) {
    const mid = (lo + hi) >> 1;
    if (cum[mid] <= d) lo = mid;
    else hi = mid;
  }
  const seg = cum[hi] - cum[lo];
  const t = seg > 0 ? (d - cum[lo]) / seg : 0;
  return [
    points[lo][0] + (points[hi][0] - points[lo][0]) * t,
    points[lo][1] + (points[hi][1] - points[lo][1]) * t,
  ];
};

// Index of the path point closest to `ll`, searching from `from` onwards
export const nearestIndex = (path, ll, from = 0) => {
  let best = from;
  let bestD = Infinity;
  for (let i = from; i < path.points.length; i++) {
    const d = haversineKm(path.points[i], ll);
    if (d < bestD) {
      bestD = d;
      best = i;
    }
  }
  return best;
};

// First stop (not the start) that is still ahead of the vehicle
export const nextStopIndex = (stopKm, km) => {
  for (let i = 1; i < stopKm.length; i++) {
    if (stopKm[i] > km + 0.05) return i;
  }
  return stopKm.length - 1;
};

export const formatKm = (km) =>
  km == null ? "-" : km < 1 ? `${Math.round(km * 1000)} m` : `${km.toFixed(1)} km`;

export const formatDuration = (min) => {
  if (min == null) return "-";
  if (min < 1) return "< 1 min";
  if (min < 60) return `${Math.round(min)} min`;
  const h = Math.floor(min / 60);
  const m = Math.round(min % 60);
  return m ? `${h} h ${m} min` : `${h} h`;
};

export const formatClock = (date) =>
  date.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" });
