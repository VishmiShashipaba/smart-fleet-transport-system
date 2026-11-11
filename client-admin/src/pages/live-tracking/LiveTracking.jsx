import { useState } from "react";
import AdminLayout from "../../components/layout/AdminLayout";
import KpiCard from "../../components/tracking/KpiCard";
import FleetMap from "../../components/tracking/FleetMap";
import VehicleList from "../../components/tracking/VehicleList";
import TripDetails from "../../components/tracking/TripDetails";
import { kpis, vehicles } from "../../utils/mockTrackingData";

const LiveTracking = () => {
  const [selectedId, setSelectedId] = useState("V1");
  const [filter, setFilter] = useState("all");

  const filtered = vehicles.filter((v) => {
    if (filter === "trip") return v.status !== "idle";
    if (filter === "delayed") return v.status === "delayed";
    if (filter === "idle") return v.status === "idle";
    return true;
  });

  const selected = vehicles.find((v) => v.id === selectedId);

  return (
    <AdminLayout>
      <div className="p-4 md:px-8 md:py-6">
        <p className="text-[11px] uppercase tracking-widest text-slate-500">Admin / Live tracking</p>
        <h1 className="mb-1 mt-1.5 text-3xl font-bold text-[#14303f]">Live Vehicle Tracking</h1>
        <p className="mb-5 text-sm text-slate-500">
          Track vehicle locations, planned routes and arrival times across every store.
        </p>

        <div className="mb-5 grid grid-cols-2 gap-4 lg:grid-cols-4">
          {kpis.map((k) => <KpiCard key={k.label} {...k} />)}
        </div>

        <div className="grid gap-5 lg:grid-cols-[1fr_340px]">
          <FleetMap
            vehicles={filtered}
            selectedId={selectedId}
            onSelect={setSelectedId}
            filter={filter}
            onFilterChange={setFilter}
          />
          <div className="flex flex-col gap-4">
            <VehicleList vehicles={filtered} selectedId={selectedId} onSelect={setSelectedId} />
            <TripDetails trip={selected?.trip} />
          </div>
        </div>
      </div>
    </AdminLayout>
  );
};

export default LiveTracking;
