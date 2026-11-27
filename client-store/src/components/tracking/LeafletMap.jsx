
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

// Check whether a vehicle has valid GPS coordinates
const hasValidLocation = (vehicle) =>
  Number.isFinite(vehicle.lat) &&
  Number.isFinite(vehicle.lng) &&
  vehicle.lat >= -90 &&
  vehicle.lat <= 90 &&
  vehicle.lng >= -180 &&
  vehicle.lng <= 180;

const vehicleIcon = (v, selected) => {
  const size = selected ? 34 : 26;
  const color = selected
    ? "#f08a3c"
    : statusStyles[v.status]?.dot || "#64748b";

  return L.divIcon({
    className: "",
    html: `<div class="grid place-items-center rounded-full border-[3px] border-white text-[10px] font-bold text-white shadow" style="width:${size}px;height:${size}px;background:${color}">${String(v.plate || v.id).slice(-3)}</div>`,
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
  });
};

const LeafletMap = ({
  vehicles = [],
  selectedId,
  onSelect,
  tripPath,
  route,
  myPos,
  target,
  picking,
  onPick,
  fitKey,
}) => {
  const mapEl = useRef(null);
  const map = useRef(null);
  const vehicleMarkers = useRef({});
  const layers = useRef({});
  const latest = useRef({});

  latest.current = {
    vehicles,
    selectedId,
    route,
    myPos,
    target,
    picking,
    onPick,
  };

  // 1. Create map once
  useEffect(() => {
    if (!mapEl.current) return;

    const m = L.map(mapEl.current).setView([7.0, 80.4], 8);

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: "&copy; OpenStreetMap contributors",
      maxZoom: 18,
    }).addTo(m);

    m.fitBounds(
      stores.map((s) => [s.lat, s.lng]),
      { padding: [40, 40] }
    );

    layers.current = {
      stores: L.layerGroup().addTo(m),
      trip: L.layerGroup().addTo(m),
      route: L.layerGroup().addTo(m),
      me: L.layerGroup().addTo(m),
    };

    stores.forEach((s) => {
      L.marker([s.lat, s.lng], { icon: storeIcon })
        .bindTooltip(s.name, {
          permanent: true,
          direction: "bottom",
          offset: [0, 10],
        })
        .addTo(layers.current.stores);
    });

    m.on("click", (e) => {
      if (latest.current.picking) {
        latest.current.onPick?.([
          e.latlng.lat,
          e.latlng.lng,
        ]);
      }
    });

    map.current = m;

    return () => {
      m.remove();
      map.current = null;
      vehicleMarkers.current = {};
      layers.current = {};
    };
  }, []);

  // 2. Vehicle markers - only vehicles with valid GPS
  useEffect(() => {
    if (!map.current) return;

    const markers = vehicleMarkers.current;

    const validVehicles = vehicles.filter(hasValidLocation);

    const ids = new Set(
      validVehicles.map((vehicle) => String(vehicle.id))
    );

    // Remove markers for vehicles without GPS
    Object.keys(markers).forEach((id) => {
      if (!ids.has(id)) {
        markers[id].remove();
        delete markers[id];
      }
    });

    // Add or update valid vehicle markers
    validVehicles.forEach((vehicle) => {
      const id = String(vehicle.id);
      const selected = id === String(selectedId);

      if (markers[id]) {
        markers[id]
          .setLatLng([vehicle.lat, vehicle.lng])
          .setIcon(vehicleIcon(vehicle, selected));

        markers[id].setZIndexOffset(selected ? 1000 : 0);
      } else {
        markers[id] = L.marker(
          [vehicle.lat, vehicle.lng],
          {
            icon: vehicleIcon(vehicle, selected),
            zIndexOffset: selected ? 1000 : 0,
          }
        )
          .on("click", () => {
            latest.current.onSelect?.(vehicle.id);
          })
          .addTo(map.current);
      }
    });
  }, [vehicles, selectedId]);

  // 3. Planned trip road
  useEffect(() => {
    const group = layers.current.trip;
    if (!group) return;

    group.clearLayers();

    if (tripPath?.length > 1) {
      L.polyline(tripPath, {
        color: "#0b6fb8",
        weight: 4,
        opacity: 0.7,
        dashArray: "2 9",
      }).addTo(group);
    }
  }, [tripPath]);

  // 4. Route and target marker
  useEffect(() => {
    const group = layers.current.route;
    if (!group) return;

    group.clearLayers();

    if (route?.points?.length > 1) {
      L.polyline(route.points, {
        color: "#f08a3c",
        weight: 6,
        opacity: 0.9,
      }).addTo(group);
    }

    if (
      target &&
      Number.isFinite(target.lat) &&
      Number.isFinite(target.lng) &&
      !(myPos && target.name === "You")
    ) {
      L.circleMarker([target.lat, target.lng], {
        radius: 8,
        color: "#fff",
        weight: 3,
        fillColor: "#14303f",
        fillOpacity: 1,
      })
        .bindTooltip(`Next stop: ${target.name}`, {
          permanent: true,
          direction: "top",
          offset: [0, -8],
        })
        .addTo(group);
    }
  }, [route, target, myPos]);

  // 5. User location
  useEffect(() => {
    const group = layers.current.me;
    if (!group) return;

    group.clearLayers();

    if (myPos) {
      L.marker(myPos, {
        icon: meIcon,
        zIndexOffset: 900,
      })
        .bindTooltip("You are here")
        .addTo(group);
    }
  }, [myPos]);

  // 6. Zoom to selected vehicle only if GPS is available
  useEffect(() => {
    const {
      vehicles: currentVehicles,
      selectedId: id,
      myPos: me,
      target: currentTarget,
    } = latest.current;

    if (!map.current) return;

    const vehicle = currentVehicles.find(
      (item) =>
        String(item.id) === String(id) &&
        hasValidLocation(item)
    );

    // No GPS: do not zoom to invalid coordinates
    if (!vehicle) {
      if (me) {
        map.current.setView(me, 12);
      }
      return;
    }

    const points = [
      [vehicle.lat, vehicle.lng],
    ];

    if (
      currentTarget &&
      Number.isFinite(currentTarget.lat) &&
      Number.isFinite(currentTarget.lng)
    ) {
      points.push([
        currentTarget.lat,
        currentTarget.lng,
      ]);
    } else if (me) {
      points.push(me);
    }

    if (points.length > 1) {
      map.current.fitBounds(points, {
        padding: [70, 70],
        maxZoom: 13,
      });
    } else {
      map.current.flyTo(
        points[0],
        Math.max(map.current.getZoom(), 10)
      );
    }
  }, [fitKey]);

  // 7. Crosshair while selecting location
  useEffect(() => {
    if (mapEl.current) {
      mapEl.current.style.cursor = picking
        ? "crosshair"
        : "";
    }
  }, [picking]);

  return (
    <div
      ref={mapEl}
      className="h-[540px] w-full"
    />
  );
};

export default LeafletMap;
