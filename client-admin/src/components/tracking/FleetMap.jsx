import { stores, statusStyles } from "../../utils/mockTrackingData";

const filters = [
  { key: "all", label: "All vehicles" },
  { key: "trip", label: "On trip" },
  { key: "delayed", label: "Delayed" },
  { key: "idle", label: "Idle" },
];

const FleetMap = ({ vehicles, selectedId, onSelect, filter, onFilterChange }) => {
  const selected = vehicles.find((v) => v.id === selectedId);

  return (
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

      <div className="relative bg-[#eef2f0]">
        {/* TODO: replace this SVG with Leaflet / Google Maps later */}
        <svg viewBox="0 0 760 470" className="block h-auto w-full">
          <path d="M0 360 C120 320 200 400 330 380 S560 300 760 340 L760 470 L0 470Z" fill="#cfe3ee" opacity=".55" />
          <g stroke="#fff" strokeWidth="10" fill="none" strokeLinecap="round">
            <path d="M40 120 L720 90" />
            <path d="M60 250 L700 240" />
            <path d="M180 30 L230 440" />
            <path d="M470 20 L520 430" />
            <path d="M60 330 L700 350" />
          </g>

          <path d="M150 330 C260 300 330 250 400 215 S560 160 620 110"
            stroke="#0b6fb8" strokeWidth="5" fill="none" strokeDasharray="2 9" strokeLinecap="round" />
          <path d="M150 330 C230 312 290 275 340 248"
            stroke="#f08a3c" strokeWidth="5" fill="none" strokeLinecap="round" />

          {stores.map((s) => (
            <g key={s.id} transform={`translate(${s.x} ${s.y})`}>
              <rect x="-11" y="-11" width="22" height="22" rx="5" fill="#14303f" />
              <text y="4" fill="#fff" fontSize="11" textAnchor="middle">S</text>
              <text y="30" fontSize="12" fontWeight="600" fill="#14303f" textAnchor="middle">{s.name}</text>
            </g>
          ))}

          {vehicles.map((v) => {
            const isSel = v.id === selectedId;
            const fill = isSel ? "#f08a3c" : statusStyles[v.status].dot;
            return (
              <g key={v.id} onClick={() => onSelect(v.id)} className="cursor-pointer">
                {isSel && <circle cx={v.x} cy={v.y} r="22" fill="#f08a3c" opacity=".25" />}
                <circle cx={v.x} cy={v.y} r={isSel ? 14 : 12} fill={fill} stroke="#fff" strokeWidth="3" />
                <text x={v.x} y={v.y + 4} fontSize="10" fontWeight="700" fill="#fff" textAnchor="middle">{v.id}</text>
              </g>
            );
          })}

          {selected?.trip && (
            <g transform={`translate(${selected.x + 16} ${selected.y - 40})`}>
              <rect width="128" height="24" rx="6" fill="#14303f" />
              <text x="64" y="16" fontSize="11" fill="#fff" textAnchor="middle">
                {selected.trip.id}{selected.trip.note ? ` · ${selected.trip.note}` : ""}
              </text>
            </g>
          )}
        </svg>

        <div className="absolute right-3 top-3 flex flex-col gap-2">
          {["+", "−", "⌖"].map((b) => (
            <button key={b} type="button" className="grid h-8 w-8 place-items-center rounded-md bg-white shadow">{b}</button>
          ))}
        </div>

        <div className="absolute bottom-3 left-3 flex gap-4 rounded-lg bg-white px-3 py-2 text-xs shadow">
          {[["Selected", "#f08a3c"], ["On time", "#2e9d62"], ["Delayed", "#d64545"], ["Idle", "#9aa7b0"]].map(([t, c]) => (
            <span key={t} className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full" style={{ background: c }} />{t}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
};

export default FleetMap;
