
import { formatTime, hasLocation } from "../../utils/trackingUtils";

const TripDetails = ({ vehicle }) => {
  if (!vehicle) {
    return (
      <div className="rounded-xl bg-white p-4 shadow-sm">
        <h3 className="mb-2 text-lg font-bold text-[#14303f]">
          Trip details
        </h3>
        <p className="text-sm text-slate-500">
          Select a vehicle to view its details.
        </p>
      </div>
    );
  }

  const trip = vehicle.trip;
  const booking = vehicle.booking;
  const gpsAvailable = hasLocation(vehicle);

  return (
    <div className="rounded-xl bg-white p-4 shadow-sm">
      <h3 className="mb-3 text-lg font-bold text-[#14303f]">
        Vehicle & Trip Details
      </h3>

      <div className="mb-3 rounded-lg bg-cyan-50 p-3">
        <p className="text-xs text-slate-500">Assigned vehicle</p>
        <p className="text-xl font-bold text-[#14303f]">
          {vehicle.plate || "Not assigned"}
        </p>
        <p className="mt-1 text-xs text-slate-600">
          {vehicle.driver || "Driver details unavailable"}
        </p>
      </div>

      {!gpsAvailable && (
        <div className="mb-3 rounded-md border border-amber-200 bg-amber-50 px-3 py-2">
          <p className="text-sm font-semibold text-amber-800">
            GPS location unavailable
          </p>
          <p className="mt-1 text-xs text-amber-700">
            The vehicle is assigned, but GPS coordinates have not been
            received yet. Live location, speed and route tracking are
            currently unavailable.
          </p>
        </div>
      )}

      {trip && (
        <>
          <h4 className="mb-2 font-semibold text-[#14303f]">
            Trip information
          </h4>

          {[
            ["Route", trip.route || "-"],
            ["Next stop", trip.nextStop || "-"],
            ["ETA", trip.eta || "-"],
            ["Speed", gpsAvailable && vehicle.speed != null
              ? `${vehicle.speed} km/h`
              : "Unavailable"],
            ["Last GPS update", formatTime(vehicle.lastUpdate)],
            ["Status", booking?.status || vehicle.status || "-"],
          ].map(([label, value]) => (
            <div
              key={label}
              className="flex justify-between gap-3 border-b border-dashed border-slate-200 py-2 text-sm"
            >
              <span className="text-slate-500">{label}</span>
              <b className="text-right text-[#14303f]">{value}</b>
            </div>
          ))}

          {gpsAvailable && (
            <>
              <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-200">
                <div
                  className="h-full bg-[#0e7490]"
                  style={{
                    width: `${Math.min(100, Math.max(0, trip.progress || 0))}%`,
                  }}
                />
              </div>
              <p className="mt-1 text-right text-xs text-slate-500">
                {trip.progress || 0}% complete
              </p>
            </>
          )}
        </>
      )}

      {booking && (
        <div className="mt-4 border-t border-slate-200 pt-3">
          <h4 className="mb-2 font-semibold text-[#14303f]">
            Booking information
          </h4>

          {[
            ["Booking ID", booking.id],
            ["Requester", booking.requester],
            ["Store", booking.store],
            ["Pickup", booking.pickupLocation],
            ["Destination", booking.destination],
            ["Cargo", `${booking.cargoRequiredKg ?? "-"} kg`],
            ["Date", booking.date],
            ["Time", booking.time],
          ].map(([label, value]) => (
            <div
              key={label}
              className="flex justify-between gap-3 border-b border-dashed border-slate-200 py-2 text-sm"
            >
              <span className="text-slate-500">{label}</span>
              <b className="text-right text-[#14303f]">
                {value || "-"}
              </b>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default TripDetails;
