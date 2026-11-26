import mongoose from "mongoose";

const TripSchema = new mongoose.Schema({
  date: String,
  departureTime: String,
  arrivalTime: String,
  actualStart: { type: Date, default: null },
  actualEnd: { type: Date, default: null },
  origin: String,
  destination: String,
  route: String,
  vehicleId: String,
  bookingId: String,
  status: { type: String, default: "Planned" },
  color: String,
}, { timestamps: true });

export default mongoose.model("Trip", TripSchema);
