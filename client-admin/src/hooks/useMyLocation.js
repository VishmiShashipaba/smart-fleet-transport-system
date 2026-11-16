import { useCallback, useEffect, useRef, useState } from "react";

// status: idle | asking | live | manual | denied | unsupported
export default function useMyLocation() {
  const [pos, setPos] = useState(null); // [lat, lng]
  const [status, setStatus] = useState("idle");
  const watchId = useRef(null);

  const stop = () => {
    if (watchId.current != null && navigator.geolocation) {
      navigator.geolocation.clearWatch(watchId.current);
      watchId.current = null;
    }
  };

  const start = useCallback(() => {
    if (!navigator.geolocation) {
      setStatus("unsupported");
      return;
    }
    stop();
    setStatus("asking");
    watchId.current = navigator.geolocation.watchPosition(
      (p) => {
        setPos([p.coords.latitude, p.coords.longitude]);
        setStatus("live");
      },
      () => setStatus("denied"),
      { enableHighAccuracy: true, maximumAge: 5000, timeout: 15000 }
    );
  }, []);

  // user picked a point on the map instead of GPS
  const setManual = useCallback((ll) => {
    stop();
    setPos(ll);
    setStatus("manual");
  }, []);

  useEffect(() => stop, []);

  return { pos, status, start, setManual };
}
