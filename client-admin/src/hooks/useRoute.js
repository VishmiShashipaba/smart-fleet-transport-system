import { useEffect, useRef, useState } from "react";
import { getRoute } from "../services/routingService";
import { haversineKm } from "../utils/geo";

// Road route from -> to. Re-fetches (throttled) while the vehicle moves.
// `key` changes when the user selects another vehicle / target.
export default function useRoute(from, to, key) {
  const [route, setRoute] = useState(null);
  const [loading, setLoading] = useState(false);
  const last = useRef({ from: null, key: null, at: 0 });
  const reqId = useRef(0);

  const fLat = from?.[0];
  const fLng = from?.[1];
  const tLat = to?.[0];
  const tLng = to?.[1];

  useEffect(() => {
    if (fLat == null || tLat == null) {
      setRoute(null);
      return;
    }
    const origin = [fLat, fLng];
    const age = Date.now() - last.current.at;
    const moved = last.current.from ? haversineKm(last.current.from, origin) : Infinity;
    const sameKey = last.current.key === key;

    const needsFetch = !sameKey || (moved >= 0.3 && age >= 4000) || age >= 20000;
    if (!needsFetch) return;

    last.current = { from: origin, key, at: Date.now() };
    const id = ++reqId.current;
    setLoading(true);
    getRoute([origin, [tLat, tLng]]).then((r) => {
      if (id !== reqId.current) return; // an newer request exists
      setRoute({ ...r, key });
      setLoading(false);
    });
  }, [fLat, fLng, tLat, tLng, key]);

  const current = route && route.key === key ? route : null;
  return { route: current, loading };
}
