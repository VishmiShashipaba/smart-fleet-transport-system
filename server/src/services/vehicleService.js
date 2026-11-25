import * as vehicleRepo from '../repositories/vehicleRepository.js';

/**
 * Service: Get Active Vehicles Count & Full Status Breakdown
 */
export const fetchActiveVehiclesCount = async (baseStoreId) => {
  const baseFilter = {};
  if (baseStoreId) baseFilter.baseStoreId = baseStoreId;

  const [totalVehicles, availableCount, onTripCount, maintenanceCount, reservedCount] = await Promise.all([
    vehicleRepo.count(baseFilter),
    vehicleRepo.count({ ...baseFilter, status: 'AVAILABLE' }),
    vehicleRepo.count({ ...baseFilter, status: 'ON_TRIP' }),
    vehicleRepo.count({ ...baseFilter, status: 'MAINTENANCE' }),
    vehicleRepo.count({ ...baseFilter, status: 'RESERVED' })
  ]);

  const activeVehiclesCount = availableCount + onTripCount;

  return {
    source: vehicleRepo.isDbConnected() ? 'mongodb' : 'in-memory',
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

  const queryFilter = {};
  if (status) queryFilter.status = status.toUpperCase();
  if (type) queryFilter.type = type;
  if (baseStoreId) queryFilter.baseStoreId = baseStoreId;
  if (coldStorage !== undefined) queryFilter.coldStorageSupported = coldStorage === 'true';
  if (search) queryFilter.$search = search.trim();

  const vehicles = await vehicleRepo.findAll(queryFilter, sort);
  return {
    source: vehicleRepo.isDbConnected() ? 'mongodb' : 'in-memory',
    count: vehicles.length,
    data: vehicles
  };
};

/**
 * Service: Find Vehicle by ObjectId or Registration Plate
 */
export const findVehicleById = async (idOrRegNumber) => {
  if (!idOrRegNumber) return null;
  const cleanId = String(idOrRegNumber).trim();

  // Try finding by ObjectId first
  let vehicle = await vehicleRepo.findById(cleanId);

  // If not found, try finding by Registration Plate
  if (!vehicle) {
    vehicle = await vehicleRepo.findByRegNumber(cleanId);
  }

  return vehicle;
};

/**
 * Service: Register / Create New Vehicle (with Validation & Bug Fixes)
 */
export const registerVehicle = async (vehicleData) => {
  const { regNumber, makeModel, maxWeightKg, maxVolumeM3, maxPallets } = vehicleData;

  // Validation checks
  if (!regNumber || !regNumber.trim()) {
    throw new Error('Registration plate is mandatory.');
  }
  if (!makeModel || !makeModel.trim()) {
    throw new Error('Vehicle make and model is mandatory.');
  }

  const weight = Number(maxWeightKg);
  const volume = Number(maxVolumeM3);
  const pallets = Number(maxPallets);

  if (isNaN(weight) || weight <= 0) {
    throw new Error('Maximum payload weight (kg) must be a positive number.');
  }
  if (isNaN(volume) || volume <= 0) {
    throw new Error('Maximum volume (m³) must be a positive number.');
  }
  if (isNaN(pallets) || pallets <= 0) {
    throw new Error('Maximum pallet bays must be a positive number.');
  }

  const cleanRegNumber = regNumber.trim().toUpperCase();

  // Check for duplicate registration plate
  const existing = await vehicleRepo.findByRegNumber(cleanRegNumber);
  if (existing) {
    throw new Error(`Vehicle with registration plate '${cleanRegNumber}' already exists in fleet.`);
  }

  const payload = {
    ...vehicleData,
    regNumber: cleanRegNumber,
    maxWeightKg: weight,
    maxVolumeM3: volume,
    maxPallets: pallets,
    currentWeightKg: 0,
    currentVolumeM3: 0,
    currentPallets: 0,
    status: vehicleData.status ? vehicleData.status.toUpperCase() : 'AVAILABLE'
  };

  const created = await vehicleRepo.create(payload);
  return {
    source: vehicleRepo.isDbConnected() ? 'mongodb' : 'in-memory',
    data: created
  };
};

/**
 * Service: Update Vehicle
 */
export const modifyVehicle = async (idOrRegNumber, updateData) => {
  const vehicle = await findVehicleById(idOrRegNumber);
  if (!vehicle) return null;

  // If updating registration number, ensure no conflict
  if (updateData.regNumber) {
    const cleanPlate = updateData.regNumber.trim().toUpperCase();
    if (cleanPlate !== vehicle.regNumber) {
      const conflict = await vehicleRepo.findByRegNumber(cleanPlate);
      if (conflict && String(conflict._id) !== String(vehicle._id)) {
        throw new Error(`Registration plate '${cleanPlate}' is already assigned to another vehicle.`);
      }
      updateData.regNumber = cleanPlate;
    }
  }

  // Validate positive numbers if updating capacities
  if (updateData.maxWeightKg !== undefined && Number(updateData.maxWeightKg) <= 0) {
    throw new Error('Maximum weight must be a positive number.');
  }
  if (updateData.maxVolumeM3 !== undefined && Number(updateData.maxVolumeM3) <= 0) {
    throw new Error('Maximum volume must be a positive number.');
  }
  if (updateData.maxPallets !== undefined && Number(updateData.maxPallets) <= 0) {
    throw new Error('Maximum pallets must be a positive number.');
  }

  const updated = await vehicleRepo.updateById(vehicle._id, updateData);
  return {
    source: vehicleRepo.isDbConnected() ? 'mongodb' : 'in-memory',
    data: updated
  };
};

/**
 * Service: Update Vehicle Status (Lifecycle Transitions)
 */
export const updateStatusService = async (idOrRegNumber, status, currentTrip = null) => {
  const validStatuses = ['AVAILABLE', 'ON_TRIP', 'MAINTENANCE', 'RESERVED'];
  const normalizedStatus = status?.toUpperCase();

  if (!validStatuses.includes(normalizedStatus)) {
    throw new Error(`Invalid status '${status}'. Must be one of: ${validStatuses.join(', ')}`);
  }

  const vehicle = await findVehicleById(idOrRegNumber);
  if (!vehicle) return null;

  // Guard: Cannot transition straight from MAINTENANCE to ON_TRIP without inspection
  if (vehicle.status === 'MAINTENANCE' && normalizedStatus === 'ON_TRIP') {
    throw new Error(`Vehicle ${vehicle.regNumber} is currently in MAINTENANCE. It must be set to AVAILABLE before being dispatched.`);
  }

  const updatePayload = { status: normalizedStatus };
  if (currentTrip !== undefined) {
    updatePayload.currentTrip = currentTrip;
  }

  return await modifyVehicle(vehicle._id, updatePayload);
};

/**
 * Service: Remove Vehicle from Fleet (with Safety Guards)
 */
export const removeVehicle = async (idOrRegNumber) => {
  const vehicle = await findVehicleById(idOrRegNumber);
  if (!vehicle) return null;

  // Safety Guards: Prevent deleting vehicles actively assigned or moving
  if (vehicle.status === 'ON_TRIP') {
    throw new Error(`Cannot delete a vehicle that is currently ON_TRIP (Vehicle ${vehicle.regNumber}).`);
  }
  if (vehicle.status === 'RESERVED') {
    throw new Error(`Cannot delete vehicle ${vehicle.regNumber}: It is currently RESERVED for an upcoming trip.`);
  }

  const deleted = await vehicleRepo.deleteById(vehicle._id);
  return {
    source: vehicleRepo.isDbConnected() ? 'mongodb' : 'in-memory',
    data: { id: vehicle._id, regNumber: vehicle.regNumber }
  };
};

/**
 * Service: Sprint 3 Capacity Validation Engine
 * Validates whether a vehicle has sufficient capacity and proper operational status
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

  const reqWeight = Number(weightKg) || 0;
  const reqVolume = Number(volumeM3) || 0;
  const reqPallets = Number(pallets) || 0;

  if (reqWeight < 0 || reqVolume < 0 || reqPallets < 0) {
    throw new Error('Requested load parameters (weight, volume, pallets) cannot be negative.');
  }

  const availableWeightKg = vehicle.maxWeightKg - (vehicle.currentWeightKg || 0);
  const availableVolumeM3 = vehicle.maxVolumeM3 - (vehicle.currentVolumeM3 || 0);
  const availablePallets = vehicle.maxPallets - (vehicle.currentPallets || 0);

  const weightFits = reqWeight <= availableWeightKg;
  const volumeFits = reqVolume <= availableVolumeM3;
  const palletsFit = reqPallets <= availablePallets;
  const coldStorageSatisfied = !requiresColdStorage || vehicle.coldStorageSupported === true;
  const isAvailableStatus = vehicle.status === 'AVAILABLE';

  const failureReasons = [];
  if (!isAvailableStatus) {
    failureReasons.push(`Vehicle is currently in '${vehicle.status}' status (only AVAILABLE vehicles can be allocated).`);
  }
  if (!weightFits) {
    failureReasons.push(`Requested weight (${reqWeight} kg) exceeds available payload capacity (${availableWeightKg} kg).`);
  }
  if (!volumeFits) {
    failureReasons.push(`Requested volume (${reqVolume} m³) exceeds available capacity (${availableVolumeM3} m³).`);
  }
  if (!palletsFit) {
    failureReasons.push(`Requested pallets (${reqPallets}) exceed available bays (${availablePallets}).`);
  }
  if (!coldStorageSatisfied) {
    failureReasons.push('Booking requires active cold storage refrigeration, which this vehicle does not support.');
  }

  const isEligible = failureReasons.length === 0;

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
