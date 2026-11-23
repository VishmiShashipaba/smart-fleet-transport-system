import mongoose from 'mongoose';
import Vehicle from '../models/Vehicle.js';

// In-memory fallback list used when MongoDB is not connected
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
    currentWeightKg: 0,
    currentVolumeM3: 0,
    currentPallets: 0,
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
    currentWeightKg: 0,
    currentVolumeM3: 0,
    currentPallets: 0,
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
    currentWeightKg: 0,
    currentVolumeM3: 0,
    currentPallets: 0,
    coldStorageSupported: true,
    tempRange: '-25°C to +5°C',
    driver: { name: 'Mahesh Gunasekara', phone: '+94 72 109 8876', rating: 4.9, experienceYears: 13 },
    fuelLevelPercent: 78,
    gpsSignal: 'Strong (Active)'
  }
];

export const isDbConnected = () => mongoose.connection.readyState === 1;

/**
 * Service: Get Active Vehicles Count & Status Breakdown
 */
export const fetchActiveVehiclesCount = async (baseStoreId) => {
  if (!isDbConnected()) {
    let filtered = memoryVehicles;
    if (baseStoreId) filtered = filtered.filter(v => v.baseStoreId === baseStoreId);

    const availableCount = filtered.filter(v => v.status === 'AVAILABLE').length;
    const onTripCount = filtered.filter(v => v.status === 'ON_TRIP').length;
    const maintenanceCount = filtered.filter(v => v.status === 'MAINTENANCE').length;
    const reservedCount = filtered.filter(v => v.status === 'RESERVED').length;
    const activeCount = availableCount + onTripCount;

    return {
      source: 'in-memory',
      activeCount,
      breakdown: {
        total: filtered.length,
        active: activeCount,
        available: availableCount,
        onTrip: onTripCount,
        maintenance: maintenanceCount,
        reserved: reservedCount
      }
    };
  }

  const baseFilter = {};
  if (baseStoreId) baseFilter.baseStoreId = baseStoreId;

  const [totalVehicles, availableCount, onTripCount, maintenanceCount, reservedCount] = await Promise.all([
    Vehicle.countDocuments(baseFilter),
    Vehicle.countDocuments({ ...baseFilter, status: 'AVAILABLE' }),
    Vehicle.countDocuments({ ...baseFilter, status: 'ON_TRIP' }),
    Vehicle.countDocuments({ ...baseFilter, status: 'MAINTENANCE' }),
    Vehicle.countDocuments({ ...baseFilter, status: 'RESERVED' })
  ]);

  const activeVehiclesCount = availableCount + onTripCount;

  return {
    source: 'mongodb',
    activeCount: activeVehiclesCount,
    breakdown: {
      total: totalVehicles,
      active: activeVehiclesCount,
      available: availableCount,
      onTrip: onTripCount,
      maintenance: maintenanceCount,
      reserved: reservedCount
    }
  };
};

/**
 * Service: Get All Vehicles with Filtering & Keyword Search
 */
export const fetchAllVehicles = async (filters = {}) => {
  const { status, type, baseStoreId, coldStorage, search, sort } = filters;

  if (!isDbConnected()) {
    let result = [...memoryVehicles];
    if (status) result = result.filter(v => v.status === status.toUpperCase());
    if (type) result = result.filter(v => v.type === type);
    if (baseStoreId) result = result.filter(v => v.baseStoreId === baseStoreId);
    if (coldStorage !== undefined) result = result.filter(v => v.coldStorageSupported === (coldStorage === 'true'));
    if (search) {
      const s = search.toLowerCase();
      result = result.filter(v =>
        v.regNumber.toLowerCase().includes(s) ||
        v.makeModel.toLowerCase().includes(s) ||
        v.driver?.name?.toLowerCase().includes(s)
      );
    }
    return { source: 'in-memory', count: result.length, data: result };
  }

  const queryFilter = {};
  if (status) queryFilter.status = status.toUpperCase();
  if (type) queryFilter.type = type;
  if (baseStoreId) queryFilter.baseStoreId = baseStoreId;
  if (coldStorage !== undefined) queryFilter.coldStorageSupported = coldStorage === 'true';
  if (search) {
    const searchRegex = new RegExp(search.trim(), 'i');
    queryFilter.$or = [
      { regNumber: searchRegex },
      { makeModel: searchRegex },
      { 'driver.name': searchRegex }
    ];
  }

  const query = Vehicle.find(queryFilter);
  if (sort) query.sort(sort);
  else query.sort({ createdAt: -1 });

  const vehicles = await query;
  return { source: 'mongodb', count: vehicles.length, data: vehicles };
};

/**
 * Service: Find Vehicle by ObjectId or Registration Plate
 */
export const findVehicleById = async (idOrRegNumber) => {
  if (!idOrRegNumber) return null;

  if (!isDbConnected()) {
    return memoryVehicles.find(
      v => v._id === idOrRegNumber || v.regNumber.toUpperCase() === idOrRegNumber.toUpperCase()
    ) || null;
  }

  let vehicle = null;
  if (mongoose.Types.ObjectId.isValid(idOrRegNumber)) {
    vehicle = await Vehicle.findById(idOrRegNumber);
  }
  if (!vehicle) {
    vehicle = await Vehicle.findOne({ regNumber: idOrRegNumber.toUpperCase() });
  }
  return vehicle;
};

/**
 * Service: Register / Create New Vehicle
 */
export const registerVehicle = async (vehicleData) => {
  const { regNumber } = vehicleData;
  if (!regNumber) throw new Error('Registration number is required');

  if (!isDbConnected()) {
    const exists = memoryVehicles.some(v => v.regNumber.toUpperCase() === regNumber.trim().toUpperCase());
    if (exists) {
      throw new Error(`Vehicle with plate '${regNumber}' already exists in fleet.`);
    }

    const newVehicle = {
      _id: `vh-mem-${Date.now()}`,
      ...vehicleData,
      regNumber: regNumber.toUpperCase(),
      currentWeightKg: 0,
      currentVolumeM3: 0,
      currentPallets: 0,
      status: vehicleData.status || 'AVAILABLE',
      createdAt: new Date().toISOString()
    };
    memoryVehicles.unshift(newVehicle);
    return { source: 'in-memory', data: newVehicle };
  }

  const existing = await Vehicle.findOne({ regNumber: regNumber.trim().toUpperCase() });
  if (existing) {
    throw new Error(`Vehicle with registration plate '${regNumber}' already exists in fleet.`);
  }

  const newVehicle = new Vehicle(vehicleData);
  const saved = await newVehicle.save();
  return { source: 'mongodb', data: saved };
};

/**
 * Service: Update Vehicle
 */
export const modifyVehicle = async (idOrRegNumber, updateData) => {
  const vehicle = await findVehicleById(idOrRegNumber);
  if (!vehicle) return null;

  if (!isDbConnected()) {
    const idx = memoryVehicles.findIndex(v => v._id === vehicle._id);
    memoryVehicles[idx] = { ...memoryVehicles[idx], ...updateData };
    return { source: 'in-memory', data: memoryVehicles[idx] };
  }

  const updated = await Vehicle.findByIdAndUpdate(
    vehicle._id,
    { $set: updateData },
    { new: true, runValidators: true }
  );
  return { source: 'mongodb', data: updated };
};

/**
 * Service: Update Vehicle Status (Sprint 2 Feature for Trip Allocation)
 */
export const updateStatusService = async (idOrRegNumber, status, currentTrip = null) => {
  const validStatuses = ['AVAILABLE', 'ON_TRIP', 'MAINTENANCE', 'RESERVED'];
  const normalizedStatus = status?.toUpperCase();

  if (!validStatuses.includes(normalizedStatus)) {
    throw new Error(`Invalid status '${status}'. Must be one of: ${validStatuses.join(', ')}`);
  }

  const updatePayload = { status: normalizedStatus };
  if (currentTrip !== undefined) {
    updatePayload.currentTrip = currentTrip;
  }

  return await modifyVehicle(idOrRegNumber, updatePayload);
};

/**
 * Service: Remove Vehicle from Fleet
 */
export const removeVehicle = async (idOrRegNumber) => {
  const vehicle = await findVehicleById(idOrRegNumber);
  if (!vehicle) return null;

  if (vehicle.status === 'ON_TRIP') {
    throw new Error('Cannot delete a vehicle that is currently ON_TRIP.');
  }

  if (!isDbConnected()) {
    const idx = memoryVehicles.findIndex(v => v._id === vehicle._id);
    const deleted = memoryVehicles.splice(idx, 1)[0];
    return { source: 'in-memory', data: deleted };
  }

  await Vehicle.findByIdAndDelete(vehicle._id);
  return { source: 'mongodb', data: { id: vehicle._id, regNumber: vehicle.regNumber } };
};

/**
 * Service: Sprint 2 Capacity Validation Engine
 * Validates whether a vehicle has sufficient physical & operational capacity for a booking/manifest
 */
export const validateCapacityService = async (idOrRegNumber, requestedLoad = {}) => {
  const vehicle = await findVehicleById(idOrRegNumber);
  if (!vehicle) return null;

  const {
    weightKg = 0,
    volumeM3 = 0,
    pallets = 0,
    requiresColdStorage = false
  } = requestedLoad;

  const availableWeightKg = vehicle.maxWeightKg - (vehicle.currentWeightKg || 0);
  const availableVolumeM3 = vehicle.maxVolumeM3 - (vehicle.currentVolumeM3 || 0);
  const availablePallets = vehicle.maxPallets - (vehicle.currentPallets || 0);

  const weightFits = weightKg <= availableWeightKg;
  const volumeFits = volumeM3 <= availableVolumeM3;
  const palletsFit = pallets <= availablePallets;
  const coldStorageSatisfied = !requiresColdStorage || vehicle.coldStorageSupported === true;
  const isAvailableStatus = vehicle.status === 'AVAILABLE';

  const isEligible = weightFits && volumeFits && palletsFit && coldStorageSatisfied && isAvailableStatus;

  const failureReasons = [];
  if (!isAvailableStatus) failureReasons.push(`Vehicle is currently '${vehicle.status}', not AVAILABLE.`);
  if (!weightFits) failureReasons.push(`Requested weight (${weightKg} kg) exceeds available payload (${availableWeightKg} kg).`);
  if (!volumeFits) failureReasons.push(`Requested volume (${volumeM3} m³) exceeds available volume (${availableVolumeM3} m³).`);
  if (!palletsFit) failureReasons.push(`Requested pallets (${pallets}) exceed available bays (${availablePallets}).`);
  if (!coldStorageSatisfied) failureReasons.push('Booking requires active cold storage, but this vehicle is not equipped with refrigeration.');

  return {
    vehicleId: vehicle._id,
    regNumber: vehicle.regNumber,
    makeModel: vehicle.makeModel,
    status: vehicle.status,
    isEligible,
    failureReasons,
    capacitySummary: {
      maxWeightKg: vehicle.maxWeightKg,
      currentWeightKg: vehicle.currentWeightKg || 0,
      availableWeightKg,
      maxVolumeM3: vehicle.maxVolumeM3,
      currentVolumeM3: vehicle.currentVolumeM3 || 0,
      availableVolumeM3,
      maxPallets: vehicle.maxPallets,
      currentPallets: vehicle.currentPallets || 0,
      availablePallets,
      coldStorageSupported: vehicle.coldStorageSupported
    }
  };
};
