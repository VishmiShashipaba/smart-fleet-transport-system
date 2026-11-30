export const STALE_MINUTES = 5;

export const isStale = (iso, now = Date.now()) =>
  !!iso && now - new Date(iso).getTime() > STALE_MINUTES * 60000;

export const getStatus = (v, now = Date.now()) => {
  if (!v.trip) return "idle";
  if (isStale(v.lastUpdate, now)) return "stale";
  return v.delayMinutes > 0 ? "delayed" : "ontime";
};

export const withStatus = (list, now = Date.now()) =>
  list.map((v) => ({ ...v, status: getStatus(v, now) }));

const pad = (n) => String(n).padStart(2, "0");

export const computeKpis = (list) => {
  const count = (s) => list.filter((v) => v.status === s).length;
  const onTrip = list.filter((v) => v.trip).length;
  return [
    { label: "Vehicles on map", value: pad(list.length), note: "Reporting GPS", tone: "text-[#0b4f8a]" },
    { label: "On trip", value: pad(onTrip), note: "Moving now", tone: "text-[#0f6b3a]" },
    { label: "Delayed", value: pad(count("delayed")), note: "Action needed", tone: "text-[#9b1c1c]" },
    { label: "Stale GPS", value: pad(count("stale")), note: "No update > 5 min", tone: "text-[#9a4a05]" },
  ];
};

export const formatTime = (iso) =>
  iso ? new Date(iso).toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", second: "2-digit" }) : "-";
