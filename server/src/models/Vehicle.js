import mongoose from 'mongoose';

const vehicleSchema = new mongoose.Schema(
  {
    regNumber: {
      type: String,
      required: [true, 'Vehicle registration number is required'],
      unique: true,
      trim: true,
      uppercase: true
    },
    makeModel: {
      type: String,
      required: [true, 'Make and model is required'],
      trim: true
    },
    type: {
      type: String,
      required: [true, 'Vehicle classification type is required'],
      enum: [
        'Light Cargo Van',
        'Medium Box Truck',
        'Heavy Duty Box Truck',
        'Refrigerated Truck',
        'High-Capacity Cold Storage Lorry',
        'Eco Heavy Hauler (EV)',
        'Compact Delivery Van'
      ],
      default: 'Light Cargo Van'
    },
    year: {
      type: Number,
      min: [2000, 'Year must be 2000 or later'],
      max: [new Date().getFullYear() + 1, 'Year cannot be in the distant future']
    },
    fuelType: {
      type: String,
      trim: true,
      default: 'Diesel Turbo'
    },
    status: {
      type: String,
      enum: ['AVAILABLE', 'ON_TRIP', 'MAINTENANCE', 'RESERVED'],
      default: 'AVAILABLE'
    },
    baseStoreId: {
      type: String,
      required: [true, 'Base store ID is required'],
      trim: true,
      default: 'STR-01'
    },
    maxWeightKg: {
      type: Number,
      required: [true, 'Maximum payload weight (kg) is required'],
      min: [0, 'Maximum weight must be positive']
    },
    maxVolumeM3: {
      type: Number,
      required: [true, 'Maximum volume (m³) is required'],
      min: [0, 'Maximum volume must be positive']
    },
    maxPallets: {
      type: Number,
      required: [true, 'Maximum pallet bays is required'],
      min: [0, 'Maximum pallets must be positive']
    },
    currentWeightKg: {
      type: Number,
      default: 0,
      min: 0
    },
    currentVolumeM3: {
      type: Number,
      default: 0,
      min: 0
    },
    currentPallets: {
      type: Number,
      default: 0,
      min: 0
    },
    coldStorageSupported: {
      type: Boolean,
      default: false
    },
    tempRange: {
      type: String,
      default: null,
      trim: true
    },
    dimensions: {
      lengthM: { type: Number, default: 0 },
      widthM: { type: Number, default: 0 },
      heightM: { type: Number, default: 0 }
    },
    driver: {
      name: { type: String, trim: true, default: '' },
      phone: { type: String, trim: true, default: '' },
      license: { type: String, trim: true, default: '' },
      rating: { type: Number, default: 5.0, min: 0, max: 5 },
      experienceYears: { type: Number, default: 0, min: 0 }
    },
    odometerKm: {
      type: Number,
      default: 0,
      min: 0
    },
    fuelLevelPercent: {
      type: Number,
      default: 100,
      min: 0,
      max: 100
    },
    nextServiceDate: {
      type: String,
      default: null
    },
    lastInspection: {
      type: String,
      default: null
    },
    gpsDeviceId: {
      type: String,
      trim: true,
      default: null
    },
    gpsSignal: {
      type: String,
      trim: true,
      default: 'Active'
    },
    currentTrip: {
      tripId: { type: String, default: null },
      originStoreId: { type: String, default: null },
      destinationStoreId: { type: String, default: null },
      departureTime: { type: String, default: null },
      eta: { type: String, default: null },
      manifestBookingId: { type: String, default: null },
      cargoSummary: { type: String, default: null }
    }
  },
  {
    timestamps: true
  }
);

// Virtual index for searching
vehicleSchema.index({ regNumber: 1, status: 1, baseStoreId: 1 });

const Vehicle = mongoose.model('Vehicle', vehicleSchema);

export default Vehicle;
