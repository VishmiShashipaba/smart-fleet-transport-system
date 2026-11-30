import { haversineKm } from "../utils/geo";

// Free public OSRM demo server (real roads). Fine for a student project / demo.
// For production, use your own OSRM server or a paid provider (Mapbox, Google, ORS).
const OSRM = "https://router.project-osrm.org/route/v1/driving";

const cache = new Map();
const keyOf = (pts) => pts.map((p) => `${p[0].toFixed(4)},${p[1].toFixed(4)}`).join(";");

// points: [[lat, lng], [lat, lng], ...]  (2 or more waypoints)
// returns { points, distanceKm, durationMin, estimated }
export async function getRoute(points) {
  const key = keyOf(points);
  if (cache.has(key)) return cache.get(key);

  try {
    const coords = points.map(([lat, lng]) => `${lng},${lat}`).join(";");
    const opts = typeof AbortSignal?.timeout === "function" ? { signal: AbortSignal.timeout(8000) } : {};
    const res = await fetch(`${OSRM}/${coords}?overview=full&geometries=geojson`, opts);
    if (!res.ok) throw new Error("routing failed");
    const data = await res.json();
    const r = data.routes?.[0];
    if (!r) throw new Error("no route");

    const out = {
      points: r.geometry.coordinates.map(([lng, lat]) => [lat, lng]),
      distanceKm: r.distance / 1000,
      durationMin: r.duration / 60,
      estimated: false,
    };
    cache.set(key, out);
    return out;
  } catch {
    // Offline / server busy: straight lines, roads are ~30% longer, 40 km/h average
    let km = 0;
    for (let i = 1; i < points.length; i++) km += haversineKm(points[i - 1], points[i]);
    const road = km * 1.3;
    return { points, distanceKm: road, durationMin: (road / 40) * 60, estimated: true };
  }
}
