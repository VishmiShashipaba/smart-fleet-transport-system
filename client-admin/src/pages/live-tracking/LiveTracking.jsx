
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
import { computeKpis, formatTime } from "../../utils/trackingUtils";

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

  const [selectedId, setSelectedId] = useState("V1");
  const [filter, setFilter] = useState("all");
  const [mode, setMode] = useState("me");
  const [picking, setPicking] = useState(false);

  const kpis = useMemo(() => computeKpis(vehicles), [vehicles]);

  useEffect(() => {
    if (vehicles.length && !vehicles.some((vehicle) => vehicle.id === selectedId)) {
      setSelectedId(vehicles[0].id);
    }
  }, [selectedId, vehicles]);

  const filtered = vehicles.filter((v) => {
    if (filter === "trip") return v.status !== "idle";
    if (filter === "delayed") return v.status === "delayed";
    if (filter === "idle") return v.status === "idle";
    return true;
  });

  const selected = vehicles.find((v) => v.id === selectedId);

  const nextStop = selected?.trip
    ? selected.trip.stops?.find(
        (s) => s.name === selected.trip.nextStop
      ) || stores.find(
        (s) => s.name === selected.trip.nextStop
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

  const from = selected
    ? [selected.lat, selected.lng]
    : null;

  const to = target
    ? [target.lat, target.lng]
    : null;

  const routeKey = `${selectedId}|${mode}|${target?.name ?? ""}|${myPos ? "me" : ""}`;

  const {
    route,
    loading: routeLoading,
  } = useRoute(from, to, routeKey);

  const tripPath = selected?.trip
    ? paths[selected.trip.id]?.points
    : null;

  const handlePick = (ll) => {
    setManual(ll);
    setPicking(false);
    setMode("me");
  };

  return (
    <div className="p-4 md:px-8 md:py-6">
      <p className="text-[11px] uppercase tracking-widest text-slate-500">
        Admin / Live tracking
      </p>

      <div className="mb-5 mt-1.5 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="mb-1 text-3xl font-bold text-[#14303f]">
            Live Vehicle Tracking
          </h1>

          <p className="text-sm text-slate-500">
            Track vehicles on the road, see the route, distance and arrival
            time to you or the next store.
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
            className="rounded-md bg-[#14303f] px-3 py-1.5 font-semibold text-white hover:bg-[#1d4a63]"
          >
            Refresh
          </button>
        </div>
      </div>

      {error && (
        <p className="mb-4 rounded-lg bg-[#fbdcdc] px-4 py-2 text-sm font-medium text-[#9b1c1c]">
          {error}
        </p>
      )}

      {loading ? (
        <p className="py-20 text-center text-slate-500">
          Loading live data...
        </p>
      ) : (
        <>
          <div className="mb-5 grid grid-cols-2 gap-4 lg:grid-cols-4">
            {kpis.map((k) => (
              <KpiCard key={k.label} {...k} />
            ))}
          </div>

          <div className="grid gap-5 lg:grid-cols-[1fr_340px]">
            <FleetMap
              vehicles={filtered}
              selectedId={selectedId}
              onSelect={(id) => {
                setSelectedId(id);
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
                onModeChange={(m) => {
                  setMode(m);
                  setPicking(false);
                }}
                route={route}
                loading={routeLoading}
                hasTarget={!!target}
                targetName={
                  target?.name === "You"
                    ? "your location"
                    : target?.name
                }
                myStatus={myStatus}
                onUseMyLocation={useMyGps}
                onPick={() => setPicking((p) => !p)}
                picking={picking}
                timeScale={timeScale}
              />

              <VehicleList
                vehicles={filtered}
                selectedId={selectedId}
                onSelect={setSelectedId}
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
