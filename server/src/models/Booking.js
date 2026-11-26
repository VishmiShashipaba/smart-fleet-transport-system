import mongoose from 'mongoose';

const BookingSchema = new mongoose.Schema(
  {
    bookingNumber: { type: String, unique: true, sparse: true },
    requester: String,
    store: String,
    storeName: String,
    origin: String,
    pickupLocation: String,
    destination: String,
    destinationStore: String,
    route: String,
    date: String,
    time: String,
    slot: String,
    vehicle: String,
    vehicleId: String,
    status: { type: String, default: 'Pending' },
    items: Array,
    notes: String,
  },
  { timestamps: true }
);

export default mongoose.models.Booking || mongoose.model('Booking', BookingSchema);
