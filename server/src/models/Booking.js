import mongoose from 'mongoose';
const BookingSchema = new mongoose.Schema({
  requester: String,
  store: String, storeName: String,
  pickupLocation: String, origin: String, from: String,
  destination: String, to: String,
  route: String,
  date: String, time: String,
  vehicle: String, vehicleId: String,
  seatsRequired: { type: Number, default: 1 },
  cargoRequiredKg: { type: Number, default: 0 },
  status: { type: String, default: 'Pending' },
}, { timestamps: true });
export default mongoose.model('Booking', BookingSchema);