import mongoose from 'mongoose';
const AllocationSchema = new mongoose.Schema({
  bookingId: String,
  vehicleId: String,
  driver: String,
  allocatedAt: { type: Date, default: Date.now }
}, { timestamps: true });
export default mongoose.models.Allocation || mongoose.model('Allocation', AllocationSchema);
