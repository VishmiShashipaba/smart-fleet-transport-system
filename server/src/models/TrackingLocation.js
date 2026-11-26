import mongoose from "mongoose";

const stopSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    lat: { type: Number, required: true, min: -90, max: 90 },
    lng: { type: Number, required: true, min: -180, max: 180 },
  },
  { _id: false }
);

const tripSnapshotSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, trim: true },
    route: { type: String, required: true, trim: true },
    nextStop: { type: String, default: "" },
    eta: { type: String, default: "" },
    progress: { type: Number, min: 0, max: 100, default: 0 },
    stops: { type: [stopSchema], default: [] },
  },
  { _id: false }
);

const trackingLocationSchema = new mongoose.Schema(
  {
    vehicleId: { type: String, required: true, trim: true, unique: true },
    plate: { type: String, required: true, trim: true },
    driver: { type: String, default: "-", trim: true },
    lat: { type: Number, required: true, min: -90, max: 90 },
    lng: { type: Number, required: true, min: -180, max: 180 },
    speed: { type: Number, required: true, min: 0 },
    lastUpdate: { type: Date, required: true, default: Date.now },
    delayMinutes: { type: Number, min: 0, default: 0 },
    trip: { type: tripSnapshotSchema, default: null },
  },
  { timestamps: true }
);

const TrackingLocation =
  mongoose.models.TrackingLocation ||
  mongoose.model("TrackingLocation", trackingLocationSchema);

export default TrackingLocation;
