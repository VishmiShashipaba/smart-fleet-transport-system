import { formatTime } from "../../utils/trackingUtils";

const TripDetails = ({ vehicle }) => {
  const trip = vehicle?.trip;

  if (!trip) {
    return (
      <div className="rounded-xl bg-white p-4 shadow-sm">
        <h3 className="mb-2 text-lg font-bold text-[#14303f]">Trip details</h3>
        <p className="text-sm text-slate-500">This vehicle has no active trip.</p>
      </div>
    );
  }

  const rows = [
    ["Route", trip.route],
    ["Next stop", trip.nextStop],
    ["ETA", trip.eta],
    ["Speed", `${vehicle.speed} km/h`],
    ["Last GPS update", formatTime(vehicle.lastUpdate)],
  ];

  return (
    <div className="rounded-xl bg-white p-4 shadow-sm">
      <h3 className="mb-2 text-lg font-bold text-[#14303f]">Trip {trip.id}</h3>
      {vehicle.status === "stale" && (
        <p className="mb-2 rounded-md bg-[#fde6d2] px-3 py-1.5 text-xs font-semibold text-[#9a4a05]">
          No GPS update for over 5 minutes. Location may be outdated.
        </p>
      )}
      {rows.map(([k, v]) => (
        <div key={k} className="flex justify-between border-b border-dashed border-slate-200 py-1.5 text-sm">
          <span className="text-slate-500">{k}</span>
          <b className="text-[#14303f]">{v}</b>
        </div>
      ))}
      <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-200">
        <div className="h-full bg-[#f08a3c]" style={{ width: `${trip.progress}%` }} />
      </div>
      <p className="mt-1 text-right text-xs text-slate-500">{trip.progress}% complete</p>
    </div>
  );
};

export default TripDetails;
