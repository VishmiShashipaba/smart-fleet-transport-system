import dotenv from 'dotenv';
import mongoose from 'mongoose';
import connectDB from '../config/db.js';
import Vehicle from '../models/Vehicle.js';

dotenv.config();

const initialVehicles = [
  {
    regNumber: 'WP-CAD-4291',
    makeModel: 'Mercedes-Benz Sprinter 314 CDI',
    type: 'Light Cargo Van',
    year: 2023,
    fuelType: 'Diesel (Euro 6)',
    status: 'AVAILABLE',
    baseStoreId: 'STR-01',
    maxWeightKg: 1400,
    maxVolumeM3: 11.5,
    maxPallets: 4,
    currentWeightKg: 0,
    currentVolumeM3: 0,
    currentPallets: 0,
    coldStorageSupported: false,
    dimensions: { lengthM: 3.2, widthM: 1.75, heightM: 1.9 },
    driver: {
      name: 'Kamal Perera',
      phone: '+94 77 123 4567',
      license: 'B-7749102',
      rating: 4.9,
      experienceYears: 6
    },
    odometerKm: 42150,
    fuelLevelPercent: 88,
    nextServiceDate: '2026-12-15',
    lastInspection: '2026-10-20',
    gpsDeviceId: 'GPS-TRK-98101',
    gpsSignal: 'Strong (Active)'
  },
  {
    regNumber: 'WP-NB-8824',
    makeModel: 'Isuzu Elf NLR 85 High-Deck',
    type: 'Medium Box Truck',
    year: 2022,
    fuelType: 'Diesel Turbo',
    status: 'ON_TRIP',
    baseStoreId: 'STR-01',
    maxWeightKg: 3500,
    maxVolumeM3: 18.0,
    maxPallets: 8,
    currentWeightKg: 2800,
    currentVolumeM3: 14.5,
    currentPallets: 6,
    coldStorageSupported: false,
    dimensions: { lengthM: 4.8, widthM: 2.1, heightM: 2.2 },
    driver: {
      name: 'Sunil Weerasinghe',
      phone: '+94 71 889 2210',
      license: 'HE-339021',
      rating: 4.7,
      experienceYears: 9
    },
    odometerKm: 98400,
    fuelLevelPercent: 64,
    nextServiceDate: '2026-11-28',
    lastInspection: '2026-10-15',
    gpsDeviceId: 'GPS-TRK-98102',
    gpsSignal: 'Transmitting (Speed 54 km/h)',
    currentTrip: {
      tripId: 'TRP-2026-041',
      originStoreId: 'STR-01',
      destinationStoreId: 'STR-02',
      departureTime: '2026-11-09 11:30 AM',
      eta: '2026-11-09 03:45 PM',
      manifestBookingId: 'BK-789',
      cargoSummary: '2,800 kg Industrial spares (80% load)'
    }
  },
  {
    regNumber: 'CP-LK-3094',
    makeModel: 'Hino 300 Series Dual-Temp',
    type: 'Refrigerated Truck',
    year: 2024,
    fuelType: 'Diesel Hybrid',
    status: 'AVAILABLE',
    baseStoreId: 'STR-02',
    maxWeightKg: 4200,
    maxVolumeM3: 20.0,
    maxPallets: 10,
    currentWeightKg: 0,
    currentVolumeM3: 0,
    currentPallets: 0,
    coldStorageSupported: true,
    tempRange: '-20°C to +8°C',
    dimensions: { lengthM: 5.2, widthM: 2.2, heightM: 2.3 },
    driver: {
      name: 'Dinesh Jayasuriya',
      phone: '+94 76 554 8901',
      license: 'HE-552190',
      rating: 5.0,
      experienceYears: 11
    },
    odometerKm: 21800,
    fuelLevelPercent: 95,
    nextServiceDate: '2027-01-10',
    lastInspection: '2026-11-02',
    gpsDeviceId: 'GPS-TRK-98103',
    gpsSignal: 'Strong (Active)'
  },
  {
    regNumber: 'SP-NC-5120',
    makeModel: 'Mitsubishi Fuso Canter FE71',
    type: 'Heavy Duty Box Truck',
    year: 2021,
    fuelType: 'Diesel Turbo',
    status: 'AVAILABLE',
    baseStoreId: 'STR-03',
    maxWeightKg: 6000,
    maxVolumeM3: 28.5,
    maxPallets: 14,
    currentWeightKg: 0,
    currentVolumeM3: 0,
    currentPallets: 0,
    coldStorageSupported: false,
    dimensions: { lengthM: 6.2, widthM: 2.3, heightM: 2.45 },
    driver: {
      name: 'Nuwan Bandara',
      phone: '+94 70 334 1198',
      license: 'HV-881273',
      rating: 4.8,
      experienceYears: 14
    },
    odometerKm: 135400,
    fuelLevelPercent: 72,
    nextServiceDate: '2026-11-20',
    lastInspection: '2026-10-05',
    gpsDeviceId: 'GPS-TRK-98104',
    gpsSignal: 'Strong (Active)'
  },
  {
    regNumber: 'WP-LH-1193',
    makeModel: 'Toyota HiAce Cargo Commuter',
    type: 'Compact Delivery Van',
    year: 2020,
    fuelType: 'Diesel',
    status: 'MAINTENANCE',
    baseStoreId: 'STR-01',
    maxWeightKg: 1100,
    maxVolumeM3: 8.5,
    maxPallets: 3,
    currentWeightKg: 0,
    currentVolumeM3: 0,
    currentPallets: 0,
    coldStorageSupported: false,
    dimensions: { lengthM: 2.9, widthM: 1.6, heightM: 1.6 },
    driver: {
      name: 'Asanka Fernando',
      phone: '+94 77 990 1234',
      license: 'B-667123',
      rating: 4.6,
      experienceYears: 4
    },
    odometerKm: 168200,
    fuelLevelPercent: 35,
    nextServiceDate: '2026-11-12',
    lastInspection: '2026-09-30',
    gpsDeviceId: 'GPS-TRK-98105',
    gpsSignal: 'Maintenance Bay'
  },
  {
    regNumber: 'SP-FR-2244',
    makeModel: 'Isuzu Forward FTR Reefer Lorry',
    type: 'High-Capacity Cold Storage Lorry',
    year: 2023,
    fuelType: 'Diesel Turbo',
    status: 'AVAILABLE',
    baseStoreId: 'STR-03',
    maxWeightKg: 8000,
    maxVolumeM3: 36.0,
    maxPallets: 16,
    coldStorageSupported: true,
    tempRange: '-25°C to +5°C',
    currentWeightKg: 0,
    currentVolumeM3: 0,
    currentPallets: 0,
    dimensions: { lengthM: 7.5, widthM: 2.4, heightM: 2.6 },
    driver: {
      name: 'Mahesh Gunasekara',
      phone: '+94 72 109 8876',
      license: 'HV-778103',
      rating: 4.9,
      experienceYears: 13
    },
    odometerKm: 67100,
    fuelLevelPercent: 78,
    nextServiceDate: '2027-02-14',
    lastInspection: '2026-10-29',
    gpsDeviceId: 'GPS-TRK-98108',
    gpsSignal: 'Strong (Active)'
  }
];

const seedData = async () => {
  try {
    await connectDB();
    await Vehicle.deleteMany();
    console.log('[Seed] Cleared existing vehicles collection');

    const created = await Vehicle.insertMany(initialVehicles);
    console.log(`[Seed] Successfully inserted ${created.length} vehicles into database`);

    process.exit(0);
  } catch (err) {
    console.error('[Seed Error]', err);
    process.exit(1);
  }
};

seedData();
