
import { formatClock, formatDuration, formatKm } from "../../utils/geo";
import { hasLocation } from "../../utils/trackingUtils";

const locationText = {
  asking: "Waiting for location permission...",
  denied:
    "Location permission blocked. Allow it in the browser address bar, or pick your location on the map.",
  unsupported:
    "This browser cannot share location. Pick your location on the map.",
};

const Stat = ({ label, value, sub }) => (
  <div className="rounded-lg bg-[#f5f7f9] px-3 py-3">
    <p className="text-[11px] font-medium uppercase tracking-widest text-slate-500">
      {label}
    </p>
    <p className="mt-1 text-2xl font-bold text-[#14303f]">{value}</p>
    {sub && <p className="text-xs text-slate-500">{sub}</p>}
  </div>
);

const RoutePanel = ({
  vehicle,
  mode,
  onModeChange,
  route,
  loading,
  hasTarget,
  targetName,
  myStatus,
  onUseMyLocation,
  onPick,
  picking,
  timeScale,
}) => {
  const gpsAvailable = vehicle ? hasLocation(vehicle) : false;
  const needLocation = mode === "me" && !hasTarget;
  const arrival = route
    ? new Date(Date.now() + route.durationMin * 60000)
    : null;

  return (
    <div className="rounded-xl bg-white p-4 shadow-sm">
      <h3 className="mb-3 text-lg font-bold text-[#14303f]">
        Route &amp; ETA
      </h3>

      <div className="mb-3 grid grid-cols-2 gap-1 rounded-lg bg-[#f5f7f9] p-1 text-xs font-semibold">
        {[["me", "To my location"], ["stop", "To next stop"]].map(
          ([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => onModeChange(key)}
              className={`rounded-md px-2 py-1.5 ${
                mode === key
                  ? "bg-[#14303f] text-white"
                  : "text-slate-500 hover:bg-white"
              }`}
            >
              {label}
            </button>
          )
        )}
      </div>

      {!vehicle && (
        <p className="text-sm text-slate-500">
          Select a vehicle to see its route.
        </p>
      )}

      {vehicle && (
        <>
          <div className="mb-3 rounded-lg bg-cyan-50 p-3">
            <p className="text-xs text-slate-500">Assigned vehicle</p>
            <p className="font-bold text-[#14303f]">
              {vehicle.plate || "-"}
            </p>
            <p className="mt-1 text-xs text-slate-600">
              Booking status: {vehicle.booking?.status || "-"}
            </p>
          </div>

          {!gpsAvailable && (
            <div className="mb-3 rounded-lg border border-amber-200 bg-amber-50 p-3">
              <p className="text-sm font-semibold text-amber-800">
                Live GPS unavailable
              </p>
              <p className="mt-1 text-xs text-amber-700">
                This vehicle is assigned, but its current GPS coordinates
                have not been received. Route, distance and ETA cannot
                currently be calculated.
              </p>
            </div>
          )}

          {gpsAvailable && needLocation && (
            <div className="space-y-2">
              <p className="text-sm text-slate-600">
                {locationText[myStatus] ||
                  "Share your location to see how far this vehicle is from you."}
              </p>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={onUseMyLocation}
                  className="flex-1 rounded-md bg-[#0e7490] px-3 py-2 text-xs font-bold text-white hover:bg-[#155e75]"
                >
                  Use my location
                </button>

                <button
                  type="button"
                  onClick={onPick}
                  className={`flex-1 rounded-md border px-3 py-2 text-xs font-bold ${
                    picking
                      ? "border-[#14303f] bg-[#14303f] text-white"
                      : "border-slate-300 text-[#14303f]"
                  }`}
                >
                  {picking ? "Cancel" : "Pick on map"}
                </button>
              </div>
            </div>
          )}

          {gpsAvailable && hasTarget && (
            <>
              <p className="mb-2 text-sm text-slate-600">
                {vehicle.plate}
                <span className="mx-2 text-slate-400">→</span>
                <b className="text-[#14303f]">{targetName}</b>
              </p>

              {!route ? (
                <p className="py-4 text-center text-sm text-slate-500">
                  {loading ? "Finding the road route..." : "No route available"}
                </p>
              ) : (
                <>
                  <div className="grid grid-cols-2 gap-2">
                    <Stat
                      label="Distance"
                      value={formatKm(route.distanceKm)}
                      sub="by road"
                    />
                    <Stat
                      label="ETA"
                      value={formatDuration(route.durationMin)}
                      sub={`arrives ~${formatClock(arrival)}`}
                    />
                  </div>

                  {route.estimated && (
                    <p className="mt-2 rounded-md bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-800">
                      Road service unavailable. Showing a straight-line estimate.
                    </p>
                  )}
                </>
              )}

              {mode === "me" && (
                <button
                  type="button"
                  onClick={onPick}
                  className="mt-3 text-xs font-semibold text-[#0b4f8a] underline"
                >
                  {picking ? "Cancel picking" : "Change my location on the map"}
                </button>
              )}
            </>
          )}
        </>
      )}

      {timeScale > 1 && (
        <p className="mt-3 border-t border-dashed border-slate-200 pt-2 text-[11px] text-slate-500">
          Demo mode: vehicles move {timeScale} times faster than real life.
          ETA is the estimated driving time.
        </p>
      )}
    </div>
  );
};

export default RoutePanel;
