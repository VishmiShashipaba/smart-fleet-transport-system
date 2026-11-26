import mongoose from 'mongoose';
const VehicleSchema = new mongoose.Schema({
  registration: String,
  plateNumber: String,
  type: { type: String, default: 'Van' },
  vehicleType: String,
  capacity: String,
  capacityKg: Number,
  seats: Number,
  store: String,
  storeName: String,
  driver: String,
  status: { type: String, default: 'Available' }
}, { timestamps: true });
export default mongoose.models.Vehicle || mongoose.model('Vehicle', VehicleSchema);
