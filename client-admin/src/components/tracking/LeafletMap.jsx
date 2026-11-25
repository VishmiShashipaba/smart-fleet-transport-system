import { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { stores, statusStyles } from "../../utils/mockTrackingData";

const storeIcon = L.divIcon({
  className: "",
  html: `<div class="grid h-6 w-6 place-items-center rounded-md bg-[#14303f] text-[11px] font-bold text-white shadow">S</div>`,
  iconSize: [24, 24],
  iconAnchor: [12, 12],
});

const meIcon = L.divIcon({
  className: "",
  html: `<div class="relative h-5 w-5"><span class="absolute inset-0 animate-ping rounded-full bg-[#2563eb] opacity-40"></span><span class="absolute inset-0 rounded-full border-[3px] border-white bg-[#2563eb] shadow"></span></div>`,
  iconSize: [20, 20],
  iconAnchor: [10, 10],
});

const vehicleIcon = (v, selected) => {
  const size = selected ? 34 : 26;
  const color = selected ? "#f08a3c" : statusStyles[v.status].dot;
  return L.divIcon({
    className: "",
    html: `<div class="grid place-items-center rounded-full border-[3px] border-white text-[10px] font-bold text-white shadow" style="width:${size}px;height:${size}px;background:${color}">${v.id}</div>`,
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
  });
};

/**
 * Props
 *  vehicles, selectedId, onSelect
 *  tripPath   : [[lat,lng],...]  full planned road of the selected trip (blue dashed)
 *  route      : { points }       vehicle -> target road route (orange)
 *  myPos      : [lat,lng] | null your location (blue dot)
 *  target     : { name, lat, lng } | null
 *  picking    : true => next map click sets "my location"
 *  onPick     : (latlng) => void
 *  fitKey     : when it changes the map zooms to the vehicle + target
 */
const LeafletMap = ({
  vehicles, selectedId, onSelect, tripPath, route, myPos, target, picking, onPick, fitKey,
}) => {
  const mapEl = useRef(null);
  const map = useRef(null);
  const vehicleMarkers = useRef({});
  const layers = useRef({});
  const latest = useRef({});
  latest.current = { vehicles, selectedId, route, myPos, target, picking, onPick };

  // 1) create the map once
  useEffect(() => {
    const m = L.map(mapEl.current).setView([7.0, 80.4], 8);
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: "┬⌐ OpenStreetMap contributors",
      maxZoom: 18,
    }).addTo(m);
    m.fitBounds(stores.map((s) => [s.lat, s.lng]), { padding: [40, 40] });

    layers.current = {
      stores: L.layerGroup().addTo(m),
      trip: L.layerGroup().addTo(m),
      route: L.layerGroup().addTo(m),
      me: L.layerGroup().addTo(m),
    };
    stores.forEach((s) =>
      L.marker([s.lat, s.lng], { icon: storeIcon })
        .bindTooltip(s.name, { permanent: true, direction: "bottom", offset: [0, 10] })
        .addTo(layers.current.stores)
    );

    m.on("click", (e) => {
      if (latest.current.picking) latest.current.onPick?.([e.latlng.lat, e.latlng.lng]);
    });

    map.current = m;
    return () => {
      m.remove();
      map.current = null;
      vehicleMarkers.current = {};
    };
  }, []);

  // 2) vehicle markers: move the existing markers (no flicker)
  useEffect(() => {
    if (!map.current) return;
    const markers = vehicleMarkers.current;
    const ids = new Set(vehicles.map((v) => v.id));

    Object.keys(markers).forEach((id) => {
      if (!ids.has(id)) {
        markers[id].remove();
        delete markers[id];
      }
    });

    vehicles.forEach((v) => {
      const sel = v.id === selectedId;
      if (markers[v.id]) {
        markers[v.id].setLatLng([v.lat, v.lng]).setIcon(vehicleIcon(v, sel));
        markers[v.id].setZIndexOffset(sel ? 1000 : 0);
      } else {
        markers[v.id] = L.marker([v.lat, v.lng], { icon: vehicleIcon(v, sel), zIndexOffset: sel ? 1000 : 0 })
          .on("click", () => latest.current.onSelect?.(v.id))
          .addTo(map.current);
      }
    });
  }, [vehicles, selectedId]);

  // 3) planned road of the selected trip
  useEffect(() => {
    const g = layers.current.trip;
    if (!g) return;
    g.clearLayers();
    if (tripPath?.length > 1) {
      L.polyline(tripPath, { color: "#0b6fb8", weight: 4, opacity: 0.7, dashArray: "2 9" }).addTo(g);
    }
  }, [tripPath]);

  // 4) route vehicle -> target (+ target marker)
  useEffect(() => {
    const g = layers.current.route;
    if (!g) return;
    g.clearLayers();
    if (route?.points?.length > 1) {
      L.polyline(route.points, { color: "#f08a3c", weight: 6, opacity: 0.9 }).addTo(g);
    }
    if (target && !(myPos && target.name === "You")) {
      L.circleMarker([target.lat, target.lng], {
        radius: 8, color: "#fff", weight: 3, fillColor: "#14303f", fillOpacity: 1,
      })
        .bindTooltip(`Next stop: ${target.name}`, { permanent: true, direction: "top", offset: [0, -8] })
        .addTo(g);
    }
  }, [route, target, myPos]);

  // 5) my location
  useEffect(() => {
    const g = layers.current.me;
    if (!g) return;
    g.clearLayers();
    if (myPos) {
      L.marker(myPos, { icon: meIcon, zIndexOffset: 900 }).bindTooltip("You are here").addTo(g);
    }
  }, [myPos]);

  // 6) zoom to vehicle + target only when the selection/mode changes
  useEffect(() => {
    const { vehicles: vs, selectedId: id, myPos: me, target: t } = latest.current;
    const v = vs.find((x) => x.id === id);
    if (!map.current || !v) return;
    const pts = [[v.lat, v.lng]];
    if (t) pts.push([t.lat, t.lng]);
    else if (me) pts.push(me);
    if (pts.length > 1) map.current.fitBounds(pts, { padding: [70, 70], maxZoom: 13 });
    else map.current.flyTo(pts[0], Math.max(map.current.getZoom(), 10));
  }, [fitKey]);

  // crosshair cursor while picking
  useEffect(() => {
    if (mapEl.current) mapEl.current.style.cursor = picking ? "crosshair" : "";
  }, [picking]);

  return <div ref={mapEl} className="h-[540px] w-full" />;
};

export default LeafletMap;
