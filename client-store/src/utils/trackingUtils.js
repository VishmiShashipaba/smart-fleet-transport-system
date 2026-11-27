
export const STALE_MINUTES = 5;

export const isStale = (iso, now = Date.now()) =>
  !!iso && now - new Date(iso).getTime() > STALE_MINUTES * 60000;

export const hasLocation = (vehicle) =>
  Number.isFinite(Number(vehicle.lat)) &&
  Number.isFinite(Number(vehicle.lng)) &&
  vehicle.lat !== null &&
  vehicle.lng !== null;

export const getStatus = (vehicle, now = Date.now()) => {
  if (!vehicle.trip) return "idle";
  if (!hasLocation(vehicle)) return "unavailable";
  if (isStale(vehicle.lastUpdate, now)) return "stale";
  return vehicle.delayMinutes > 0 ? "delayed" : "ontime";
};

export const withStatus = (list, now = Date.now()) =>
  list.map((vehicle) => ({
    ...vehicle,
    status: getStatus(vehicle, now),
  }));

const pad = (n) => String(n).padStart(2, "0");

export const computeKpis = (list) => {
  const count = (status) =>
    list.filter((vehicle) => vehicle.status === status).length;

  const onMap = list.filter(hasLocation).length;
  const onTrip = list.filter((vehicle) => vehicle.trip).length;

  return [
    {
      label: "Vehicles on map",
      value: pad(onMap),
      note: "Reporting GPS",
      tone: "text-[#0b4f8a]",
    },
    {
      label: "On trip",
      value: pad(onTrip),
      note: "Assigned or travelling",
      tone: "text-[#0f6b3a]",
    },
    {
      label: "Delayed",
      value: pad(count("delayed")),
      note: "Action needed",
      tone: "text-[#9b1c1c]",
    },
    {
      label: "GPS unavailable",
      value: pad(count("unavailable")),
      note: "Location not received",
      tone: "text-[#9a4a05]",
    },
  ];
};

export const formatTime = (iso) =>
  iso
    ? new Date(iso).toLocaleTimeString("en-US", {
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
      })
    : "-";
