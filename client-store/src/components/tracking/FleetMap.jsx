import LeafletMap from "./LeafletMap";

const filters = [
  { key: "all", label: "All vehicles" },
  { key: "trip", label: "On trip" },
  { key: "delayed", label: "Delayed" },
  { key: "idle", label: "Idle" },
];

const legend = [
  ["You", "#2563eb"], ["Selected", "#f08a3c"], ["On time", "#2e9d62"],
  ["Delayed", "#d64545"], ["Stale", "#e0a030"], ["Idle", "#9aa7b0"],
];

const FleetMap = ({ filter, onFilterChange, picking, ...mapProps }) => (
  <div className="overflow-hidden rounded-xl bg-white shadow-sm">
    <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 px-5 py-4">
      <h3 className="mr-auto text-lg font-bold text-[#14303f]">Fleet map</h3>
      {filters.map((f) => (
        <button
          key={f.key}
          type="button"
          onClick={() => onFilterChange(f.key)}
          className={`rounded-full border px-3 py-1 text-xs ${
            filter === f.key
              ? "border-[#14303f] bg-[#14303f] text-white"
              : "border-slate-200 text-slate-500 hover:bg-slate-50"
          }`}
        >
          {f.label}
        </button>
      ))}
    </div>

    <div className="relative">
      <LeafletMap picking={picking} {...mapProps} />

      {picking && (
        <div className="absolute left-1/2 top-3 z-[1000] -translate-x-1/2 rounded-lg bg-[#14303f] px-4 py-2 text-sm font-semibold text-white shadow">
          Click anywhere on the map to set your location
        </div>
      )}

      <div className="absolute bottom-3 left-3 z-[1000] flex flex-wrap gap-x-4 gap-y-1 rounded-lg bg-white px-3 py-2 text-xs shadow">
        {legend.map(([t, c]) => (
          <span key={t} className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full" style={{ background: c }} />
            {t}
          </span>
        ))}
      </div>
    </div>
  </div>
);

export default FleetMap;
