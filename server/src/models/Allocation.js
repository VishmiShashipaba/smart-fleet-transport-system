import mongoose from 'mongoose';
const AllocationSchema = new mongoose.Schema({ requestId: String, bookingId: String, bookingCode: String, vehicleId: String, driver: String, allocatedAt: String }, { timestamps: true });
export default mongoose.model('Allocation', AllocationSchema);