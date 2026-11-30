import mongoose from 'mongoose';
import Vehicle from '../models/Vehicle.js';

// In-memory fallback list used when MongoDB is offline
export let memoryVehicles = [
  {
    _id: 'vh-mem-01',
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
    driver: { name: 'Kamal Perera', phone: '+94 77 123 4567', rating: 4.9, experienceYears: 6 },
    fuelLevelPercent: 88,
    gpsSignal: 'Strong (Active)'
  },
  {
    _id: 'vh-mem-02',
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
    driver: { name: 'Sunil Weerasinghe', phone: '+94 71 889 2210', rating: 4.7, experienceYears: 9 },
    fuelLevelPercent: 64,
    gpsSignal: 'Transmitting'
  },
  {
    _id: 'vh-mem-03',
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
    driver: { name: 'Dinesh Jayasuriya', phone: '+94 76 554 8901', rating: 5.0, experienceYears: 11 },
    fuelLevelPercent: 95,
    gpsSignal: 'Strong (Active)'
  },
  {
    _id: 'vh-mem-04',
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
    coldStorageSupported: false,
    driver: { name: 'Nuwan Bandara', phone: '+94 70 334 1198', rating: 4.8, experienceYears: 14 },
    fuelLevelPercent: 72,
    gpsSignal: 'Strong (Active)'
  },
  {
    _id: 'vh-mem-05',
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
    coldStorageSupported: false,
    driver: { name: 'Asanka Fernando', phone: '+94 77 990 1234', rating: 4.6, experienceYears: 4 },
    fuelLevelPercent: 35,
    gpsSignal: 'Maintenance Bay'
  },
  {
    _id: 'vh-mem-06',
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
    driver: { name: 'Mahesh Gunasekara', phone: '+94 72 109 8876', rating: 4.9, experienceYears: 13 },
    fuelLevelPercent: 78,
    gpsSignal: 'Strong (Active)'
  }
];

export const isDbConnected = () => mongoose.connection.readyState === 1;

/**
 * Repository: Find all vehicles matching filter criteria
 */
export const findAll = async (filter = {}, sort = { createdAt: -1 }) => {
  if (!isDbConnected()) {
    let result = [...memoryVehicles];
    if (filter.status) result = result.filter(v => v.status === filter.status);
    if (filter.type) result = result.filter(v => v.type === filter.type);
    if (filter.baseStoreId) result = result.filter(v => v.baseStoreId === filter.baseStoreId);
    if (filter.coldStorageSupported !== undefined) {
      result = result.filter(v => v.coldStorageSupported === filter.coldStorageSupported);
    }
    if (filter.$search) {
      const s = filter.$search.toLowerCase();
      result = result.filter(v =>
        v.regNumber.toLowerCase().includes(s) ||
        v.makeModel.toLowerCase().includes(s) ||
        v.driver?.name?.toLowerCase().includes(s)
      );
    }
    return result;
  }

  const queryFilter = { ...filter };
  delete queryFilter.$search;

  if (filter.$search) {
    const searchRegex = new RegExp(filter.$search.trim(), 'i');
    queryFilter.$or = [
      { regNumber: searchRegex },
      { makeModel: searchRegex },
      { 'driver.name': searchRegex }
    ];
  }

  return await Vehicle.find(queryFilter).sort(sort);
};

/**
 * Repository: Find vehicle by MongoDB ObjectId
 */
export const findById = async (id) => {
  if (!id) return null;

  if (!isDbConnected()) {
    return memoryVehicles.find(v => v._id === id) || null;
  }

  if (!mongoose.Types.ObjectId.isValid(id)) return null;
  return await Vehicle.findById(id);
};

/**
 * Repository: Find vehicle by registration plate
 */
export const findByRegNumber = async (regNumber) => {
  if (!regNumber) return null;
  const cleanPlate = regNumber.trim().toUpperCase();

  if (!isDbConnected()) {
    return memoryVehicles.find(v => v.regNumber.toUpperCase() === cleanPlate) || null;
  }

  return await Vehicle.findOne({ regNumber: cleanPlate });
};

/**
 * Repository: Count vehicles matching query
 */
export const count = async (filter = {}) => {
  if (!isDbConnected()) {
    let result = memoryVehicles;
    if (filter.baseStoreId) result = result.filter(v => v.baseStoreId === filter.baseStoreId);
    if (filter.status) result = result.filter(v => v.status === filter.status);
    return result.length;
  }

  return await Vehicle.countDocuments(filter);
};

/**
 * Repository: Create new vehicle document
 */
export const create = async (vehicleData) => {
  if (!isDbConnected()) {
    const newVehicle = {
      _id: `vh-mem-${Date.now()}`,
      ...vehicleData,
      regNumber: vehicleData.regNumber.trim().toUpperCase(),
      currentWeightKg: 0,
      currentVolumeM3: 0,
      currentPallets: 0,
      createdAt: new Date().toISOString()
    };
    memoryVehicles.unshift(newVehicle);
    return newVehicle;
  }

  const newVehicle = new Vehicle(vehicleData);
  return await newVehicle.save();
};

/**
 * Repository: Update vehicle by identifier
 */
export const updateById = async (id, updateData) => {
  if (!isDbConnected()) {
    const idx = memoryVehicles.findIndex(v => v._id === id || v.regNumber.toUpperCase() === id.toUpperCase());
    if (idx === -1) return null;
    memoryVehicles[idx] = { ...memoryVehicles[idx], ...updateData };
    return memoryVehicles[idx];
  }

  if (mongoose.Types.ObjectId.isValid(id)) {
    return await Vehicle.findByIdAndUpdate(id, { $set: updateData }, { new: true, runValidators: true });
  }

  return await Vehicle.findOneAndUpdate(
    { regNumber: id.toUpperCase() },
    { $set: updateData },
    { new: true, runValidators: true }
  );
};

/**
 * Repository: Delete vehicle by identifier
 */
export const deleteById = async (id) => {
  if (!isDbConnected()) {
    const idx = memoryVehicles.findIndex(v => v._id === id || v.regNumber.toUpperCase() === id.toUpperCase());
    if (idx === -1) return null;
    return memoryVehicles.splice(idx, 1)[0];
  }

  if (mongoose.Types.ObjectId.isValid(id)) {
    return await Vehicle.findByIdAndDelete(id);
  }

  return await Vehicle.findOneAndDelete({ regNumber: id.toUpperCase() });
};
