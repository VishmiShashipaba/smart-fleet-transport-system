/** Distance and ETA helpers (no external map API needed). */

const R_KM = 6371;
const toRad = (deg) => (deg * Math.PI) / 180;

/** Straight-line distance in km between two {lat, lng} points. */
export function haversineKm(a, b) {
  if (!a || !b) return 0;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R_KM * Math.asin(Math.sqrt(h));
}

/** Roads are never straight: multiply straight-line distance by this factor. */
export const ROAD_FACTOR = 1.3;

export const roadKm = (a, b) => haversineKm(a, b) * ROAD_FACTOR;

/** Minutes to drive `km` at `speedKmh` (falls back to a sensible speed when 0/unknown). */
export function travelMinutes(km, speedKmh) {
  const speed = speedKmh && speedKmh > 5 ? speedKmh : 40;
  return Math.round((km / speed) * 60);
}
