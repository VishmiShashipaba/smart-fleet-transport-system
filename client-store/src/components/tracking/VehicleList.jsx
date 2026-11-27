
import { statusStyles } from "../../utils/mockTrackingData";

const VehicleList = ({ vehicles = [], selectedId, onSelect }) => {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
      <h3 className="mb-3 text-lg font-bold text-[#083344]">
        Vehicles
      </h3>

      {vehicles.length === 0 ? (
        <p className="rounded-lg bg-slate-50 p-4 text-center text-sm text-slate-500">
          No vehicles available.
        </p>
      ) : (
        <div className="space-y-2">
          {vehicles.map((v) => {
            const style = statusStyles?.[v.status] || {
              pill: "bg-slate-100 text-slate-600",
              label: v.status || "Unknown",
            };

            const isSelected =
              String(v.id) === String(selectedId);

            return (
              <button
                key={v.id}
                type="button"
                onClick={() => onSelect(v.id)}
                className={`flex w-full items-center justify-between gap-3 rounded-lg border px-3 py-3 text-left transition ${
                  isSelected
                    ? "border-[#0e7490] bg-cyan-50"
                    : "border-slate-200 hover:bg-slate-50"
                }`}
              >
                <div className="min-w-0">
                  <p className="text-sm font-bold text-[#083344]">
                    {v.plate || "Unknown Vehicle"} · {v.id}
                  </p>

                  <p className="mt-1 text-xs text-slate-500">
                    {v.trip
                      ? `Driver: ${v.driver || "Unavailable"} · ${v.trip.id || ""}`
                      : "No active trip"}
                  </p>
                </div>

                <span
                  className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-semibold ${style.pill || "bg-slate-100 text-slate-600"}`}
                >
                  {style.label || v.status || "Unknown"}
                </span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default VehicleList;
