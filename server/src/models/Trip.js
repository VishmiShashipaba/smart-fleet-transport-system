import mongoose from 'mongoose';

const ChecklistItemSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    code: { type: String, default: '' },
    expectedQty: { type: Number, required: true, default: 0 },
    countedQty: { type: Number, default: 0 },
    unit: { type: String, default: 'Boxes' },
    condition: {
      type: String,
      enum: ['Good Condition', 'Damaged', 'Minor Wear', 'Repackaged'],
      default: 'Good Condition',
    },
    status: {
      type: String,
      enum: ['Verified', 'Discrepancy', 'Pending'],
      default: 'Pending',
    },
  },
  { _id: true }
);

const VerifiedBySchema = new mongoose.Schema(
  {
    driverVerified: { type: Boolean, default: false },
    driverPin: { type: String, default: '' },
    storeStaff: { type: String, default: '' },
    staffRole: { type: String, default: '' },
    verifiedAt: { type: Date },
  },
  { _id: false }
);

const TripSchema = new mongoose.Schema(
  {
    tripNumber: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      index: true,
    },
    bookingId: {
      type: String,
      trim: true,
      index: true,
    },
    origin: {
      type: String,
      required: true,
      trim: true,
    },
    destination: {
      type: String,
      required: true,
      trim: true,
    },
    route: {
      type: String,
      trim: true,
    },
    date: {
      type: String, // e.g. "2026-11-04" or "11/04/2026"
      required: true,
      index: true,
    },
    scheduledTime: {
      type: String, // e.g. "08:30 AM"
      default: '08:30 AM',
    },
    plannedStart: {
      type: Date,
      required: true,
      index: true,
    },
    plannedEnd: {
      type: Date,
      required: true,
    },
    actualStart: {
      type: Date,
    },
    actualEnd: {
      type: Date,
    },
    bay: {
      type: String,
      trim: true,
      default: 'Bay 1',
    },
    vehicleId: {
      type: String,
      trim: true,
    },
    vehicle: {
      type: String,
      trim: true,
      default: 'Unassigned',
    },
    vehicleType: {
      type: String,
      default: 'Heavy Truck',
    },
    driver: {
      type: String,
      default: 'Unassigned',
    },
    driverPhone: {
      type: String,
      default: '',
    },
    type: {
      type: String,
      enum: ['Outbound', 'Inbound', 'Dispatches', 'Deliveries'],
      default: 'Outbound',
    },
    status: {
      type: String,
      enum: [
        'Scheduled',
        'Loading',
        'At Gate',
        'In transit',
        'Delayed',
        'Completed',
        'Cancelled',
        'Confirmed',
      ],
      default: 'Scheduled',
      index: true,
    },
    items: [ChecklistItemSchema],
    notes: {
      type: String,
      default: '',
    },
    verifiedBy: {
      type: VerifiedBySchema,
      default: () => ({}),
    },
    isCancelled: {
      type: Boolean,
      default: false,
    },
    color: {
      type: String,
      default: '#0F2B34',
    },
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      transform: function (doc, ret) {
        ret.id = ret._id.toString();
        return ret;
      },
    },
    toObject: {
      virtuals: true,
      transform: function (doc, ret) {
        ret.id = ret._id.toString();
        return ret;
      },
    },
  }
);

// Helpful index combinations
TripSchema.index({ date: 1, status: 1 });
TripSchema.index({ date: 1, bay: 1 });

const Trip = mongoose.models.Trip || mongoose.model('Trip', TripSchema);
export default Trip;
