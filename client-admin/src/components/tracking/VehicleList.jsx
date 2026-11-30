import { statusStyles } from "../../utils/mockTrackingData";

const VehicleList = ({ vehicles, selectedId, onSelect }) => (
  <div className="rounded-xl bg-white p-4 shadow-sm">
    <h3 className="mb-2 text-lg font-bold text-[#14303f]">Vehicles</h3>
    <div className="space-y-1">
      {vehicles.map((v) => (
        <button
          key={v.id}
          type="button"
          onClick={() => onSelect(v.id)}
          className={`flex w-full items-center justify-between rounded-lg border px-3 py-2.5 text-left ${
            v.id === selectedId ? "border-[#f08a3c] bg-[#fde6d2]" : "border-transparent hover:bg-slate-50"
          }`}
        >
          <div>
            <p className="text-sm font-bold text-[#14303f]">{v.plate} ┬╖ {v.id}</p>
            <p className="text-xs text-slate-500">
              {v.trip ? `Driver: ${v.driver} ┬╖ ${v.trip.id}` : "No active trip"}
            </p>
          </div>
          <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${statusStyles[v.status].pill}`}>
            {statusStyles[v.status].label}
          </span>
        </button>
      ))}
    </div>
  </div>
);

export default VehicleList;
