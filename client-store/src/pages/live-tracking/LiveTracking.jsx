
import { useEffect, useMemo, useState } from "react";

import KpiCard from "../../components/tracking/KpiCard";
import FleetMap from "../../components/tracking/FleetMap";
import VehicleList from "../../components/tracking/VehicleList";
import TripDetails from "../../components/tracking/TripDetails";
import RoutePanel from "../../components/tracking/RoutePanel";

import useLiveTracking from "../../hooks/useLiveTracking";
import useMyLocation from "../../hooks/useMyLocation";
import useRoute from "../../hooks/useRoute";

import { stores } from "../../utils/mockTrackingData";
import {
  computeKpis,
  formatTime,
  hasLocation,
} from "../../utils/trackingUtils";

const LiveTracking = () => {
  const {
    vehicles,
    paths,
    loading,
    error,
    updatedAt,
    refresh,
    timeScale,
  } = useLiveTracking(10000);

  const {
    pos: myPos,
    status: myStatus,
    start: useMyGps,
    setManual,
  } = useMyLocation();

  const [selectedId, setSelectedId] = useState("");
  const [filter, setFilter] = useState("all");
  const [mode, setMode] = useState("me");
  const [picking, setPicking] = useState(false);

  // Automatically select the first available vehicle.
  useEffect(() => {
    if (
      vehicles.length > 0 &&
      !vehicles.some((v) => String(v.id) === String(selectedId))
    ) {
      setSelectedId(String(vehicles[0].id));
    }
  }, [vehicles, selectedId]);

  const kpis = useMemo(
    () => computeKpis(vehicles),
    [vehicles]
  );

  const filtered = vehicles.filter((vehicle) => {
    if (filter === "trip") return vehicle.status !== "idle";
    if (filter === "delayed") return vehicle.status === "delayed";
    if (filter === "idle") return vehicle.status === "idle";
    return true;
  });

  // Use the selected vehicle, or the first vehicle while selection updates.
  const selected =
    vehicles.find(
      (vehicle) => String(vehicle.id) === String(selectedId)
    ) || vehicles[0] || null;

  const nextStop = selected?.trip
    ? selected.trip.stops?.find(
        (stop) => stop.name === selected.trip.nextStop
      ) ||
      stores.find(
        (store) => store.name === selected.trip.nextStop
      )
    : null;

  let target = null;

  if (mode === "me" && myPos) {
    target = {
      name: "You",
      lat: myPos[0],
      lng: myPos[1],
    };
  }

  if (mode === "stop" && nextStop) {
    target = {
      name: nextStop.name,
      lat: nextStop.lat,
      lng: nextStop.lng,
    };
  }

  // Never calculate a route without valid vehicle GPS coordinates.
  const from =
    selected && hasLocation(selected)
      ? [Number(selected.lat), Number(selected.lng)]
      : null;

  const validTarget =
    target &&
    Number.isFinite(Number(target.lat)) &&
    Number.isFinite(Number(target.lng));

  const to = validTarget
    ? [Number(target.lat), Number(target.lng)]
    : null;

  const routeKey = [
    selected?.id || "",
    mode,
    target?.name || "",
    to ? to.join(",") : "",
  ].join("|");

  const {
    route,
    loading: routeLoading,
  } = useRoute(from, to, routeKey);

  const tripPath = selected?.trip
    ? paths[selected.trip.id]?.points
    : null;

  const handlePick = (location) => {
    setManual(location);
    setPicking(false);
    setMode("me");
  };

  return (
    <div className="p-4 md:px-8 md:py-6">
      <p className="text-[11px] uppercase tracking-widest text-slate-500">
        Store / Live tracking
      </p>

      <div className="mb-5 mt-1.5 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="mb-1 text-3xl font-bold text-[#14303f]">
            Live Vehicle Tracking
          </h1>

          <p className="text-sm text-slate-500">
            View assigned vehicles, booking details and available
            vehicle location information.
          </p>
        </div>

        <div className="flex items-center gap-3 text-xs text-slate-500">
          <span>
            Last update:{" "}
            {updatedAt
              ? formatTime(updatedAt.toISOString())
              : "-"}
          </span>

          <button
            type="button"
            onClick={refresh}
            className="rounded-md bg-[#0e7490] px-3 py-1.5 font-semibold text-white hover:bg-[#155e75]"
          >
            Refresh
          </button>
        </div>
      </div>

      {error && (
        <p className="mb-4 rounded-lg bg-red-50 px-4 py-2 text-sm font-medium text-red-700">
          {error}
        </p>
      )}

      {loading ? (
        <p className="py-20 text-center text-slate-500">
          Loading tracking data...
        </p>
      ) : (
        <>
          <div className="mb-5 grid grid-cols-2 gap-4 lg:grid-cols-4">
            {kpis.map((kpi) => (
              <KpiCard key={kpi.label} {...kpi} />
            ))}
          </div>

          <div className="grid gap-5 lg:grid-cols-[1fr_340px]">
            <FleetMap
              vehicles={filtered}
              selectedId={String(selected?.id || "")}
              onSelect={(id) => {
                setSelectedId(String(id));
                setPicking(false);
              }}
              filter={filter}
              onFilterChange={setFilter}
              tripPath={tripPath}
              route={route}
              myPos={myPos}
              target={target}
              picking={picking}
              onPick={handlePick}
              fitKey={routeKey}
            />

            <div className="flex flex-col gap-4">
              <RoutePanel
                vehicle={selected}
                mode={mode}
                onModeChange={(newMode) => {
                  setMode(newMode);
                  setPicking(false);
                }}
                route={from && to ? route : null}
                loading={routeLoading}
                hasTarget={!!(from && to)}
                targetName={
                  target?.name === "You"
                    ? "your location"
                    : target?.name
                }
                myStatus={myStatus}
                onUseMyLocation={useMyGps}
                onPick={() => setPicking((current) => !current)}
                picking={picking}
                timeScale={timeScale}
              />

              <VehicleList
                vehicles={filtered}
                selectedId={String(selected?.id || "")}
                onSelect={(id) => setSelectedId(String(id))}
              />

              <TripDetails vehicle={selected} />
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default LiveTracking;
