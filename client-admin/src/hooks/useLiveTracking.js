import { useCallback, useEffect, useRef, useState } from "react";
import { getLiveVehicles } from "../services/trackingService";
import { getRoute } from "../services/routingService";
import { mockVehicles } from "../utils/mockTrackingData";
import { withStatus, isStale } from "../utils/trackingUtils";
import { buildPath, pointAt, nearestIndex, nextStopIndex } from "../utils/geo";

const USE_MOCK = import.meta.env.VITE_USE_MOCK === "true";
const TICK_MS = 1000;

// Demo mode: vehicles move this many times faster than real life so you can watch them
export const TIME_SCALE = USE_MOCK ? 60 : 1;

export default function useLiveTracking(intervalMs = 10000) {
  const [vehicles, setVehicles] = useState([]);
  const [paths, setPaths] = useState({}); // tripId -> road path
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [updatedAt, setUpdatedAt] = useState(null);

  const baseRef = useRef([]); // demo vehicles (raw)
  const pathsRef = useRef({});
  const pendingRef = useRef(new Set());
  const travelRef = useRef({}); // vehicleId -> km travelled on its trip

  // Load the road geometry for every trip once (stop 1 -> stop 2 -> ...)
  const fetchPaths = useCallback((list) => {
    list.forEach((v) => {
      const stops = v.trip?.stops;
      const tripId = v.trip?.id;
      if (!tripId || !stops || stops.length < 2) return;
      if (pathsRef.current[tripId] || pendingRef.current.has(tripId)) return;
      pendingRef.current.add(tripId);

      getRoute(stops.map((s) => [s.lat, s.lng])).then((r) => {
        const p = buildPath(r.points);
        p.estimated = r.estimated;
        let from = 0;
        p.stopKm = stops.map((s) => {
          const i = nearestIndex(p, [s.lat, s.lng], from);
          from = i;
          return p.cum[i];
        });
        pathsRef.current[tripId] = p;
        pendingRef.current.delete(tripId);
        setPaths({ ...pathsRef.current });
      });
    });
  }, []);

  // ---------- real API mode: poll the backend ----------
  const loadReal = useCallback(async () => {
    try {
      const raw = await getLiveVehicles();
      setVehicles(withStatus(raw));
      setError(null);
      setUpdatedAt(new Date());
      fetchPaths(raw);
    } catch {
      setError("Could not reach the server. Showing the last known data.");
    } finally {
      setLoading(false);
    }
  }, [fetchPaths]);

  useEffect(() => {
    if (USE_MOCK) return;
    loadReal();
    const id = setInterval(loadReal, intervalMs);
    return () => clearInterval(id);
  }, [loadReal, intervalMs]);

  // ---------- demo mode: vehicles drive along the real roads ----------
  useEffect(() => {
    if (!USE_MOCK) return;

    baseRef.current = mockVehicles();
    setVehicles(withStatus(baseRef.current));
    setLoading(false);
    setUpdatedAt(new Date());
    fetchPaths(baseRef.current);

    const tick = () => {
      const now = Date.now();
      baseRef.current = baseRef.current.map((v) => {
        const path = v.trip && pathsRef.current[v.trip.id];
        if (!path || path.totalKm === 0) return v;

        let km = travelRef.current[v.id] ?? (v.trip.progress / 100) * path.totalKm;
        const moving = v.speed > 0 && !isStale(v.lastUpdate, now) ;
        if (moving) {
          km += (v.speed * TIME_SCALE * TICK_MS) / 3600000;
          if (km >= path.totalKm) km = 0; // demo: start the trip again
        }
        travelRef.current[v.id] = km;

        const [lat, lng] = pointAt(path, km);
        const next = path.stopKm ? v.trip.stops[nextStopIndex(path.stopKm, km)] : null;

        return {
          ...v,
          lat,
          lng,
          lastUpdate: v.speed > 0 ? new Date(now).toISOString() : v.lastUpdate,
          trip: {
            ...v.trip,
            progress: Math.round((km / path.totalKm) * 100),
            nextStop: next ? next.name : v.trip.nextStop,
          },
        };
      });
      setVehicles(withStatus(baseRef.current, now));
      setUpdatedAt(new Date(now));
    };

    const id = setInterval(tick, TICK_MS);
    return () => clearInterval(id);
  }, [fetchPaths]);

  const refresh = useCallback(() => {
    if (USE_MOCK) setUpdatedAt(new Date());
    else loadReal();
  }, [loadReal]);

  return { vehicles, paths, loading, error, updatedAt, refresh, timeScale: TIME_SCALE };
}
