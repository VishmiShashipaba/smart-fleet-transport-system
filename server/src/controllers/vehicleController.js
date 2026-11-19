import mongoose from 'mongoose';
import Vehicle from '../models/Vehicle.js';

// In-memory fallback list used when MongoDB is not connected yet
let memoryVehicles = [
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

// Helper to determine if connected to MongoDB
const isDbConnected = () => mongoose.connection.readyState === 1;

/**
 * @desc    Get count of active vehicles (Sprint 1 Feature for Oditha)
 * @route   GET /api/vehicles/active-count
 * @access  Public
 */
export const getActiveVehiclesCount = async (req, res) => {
  try {
    const { baseStoreId } = req.query;

    if (!isDbConnected()) {
      let filtered = memoryVehicles;
      if (baseStoreId) filtered = filtered.filter(v => v.baseStoreId === baseStoreId);

      const availableCount = filtered.filter(v => v.status === 'AVAILABLE').length;
      const onTripCount = filtered.filter(v => v.status === 'ON_TRIP').length;
      const maintenanceCount = filtered.filter(v => v.status === 'MAINTENANCE').length;
      const reservedCount = filtered.filter(v => v.status === 'RESERVED').length;
      const activeCount = availableCount + onTripCount;

      return res.status(200).json({
        success: true,
        source: 'in-memory (database not connected yet)',
        data: {
          activeCount,
          breakdown: {
            total: filtered.length,
            active: activeCount,
            available: availableCount,
            onTrip: onTripCount,
            maintenance: maintenanceCount,
            reserved: reservedCount
          }
        }
      });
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

    return res.status(200).json({
      success: true,
      source: 'mongodb',
      data: {
        activeCount: activeVehiclesCount,
        breakdown: {
          total: totalVehicles,
          active: activeVehiclesCount,
          available: availableCount,
          onTrip: onTripCount,
          maintenance: maintenanceCount,
          reserved: reservedCount
        }
      }
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve active vehicles count',
      error: error.message
    });
  }
};

/**
 * @desc    Get all vehicles (with filtering and search)
 * @route   GET /api/vehicles
 * @access  Public
 */
export const getAllVehicles = async (req, res) => {
  try {
    const { status, type, baseStoreId, coldStorage, search } = req.query;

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

      return res.status(200).json({
        success: true,
        source: 'in-memory (database not connected yet)',
        count: result.length,
        data: result
      });
    }

    const filter = {};
    if (status) filter.status = status.toUpperCase();
    if (type) filter.type = type;
    if (baseStoreId) filter.baseStoreId = baseStoreId;
    if (coldStorage !== undefined) filter.coldStorageSupported = coldStorage === 'true';

    if (search) {
      const searchRegex = new RegExp(search.trim(), 'i');
      filter.$or = [
        { regNumber: searchRegex },
        { makeModel: searchRegex },
        { 'driver.name': searchRegex }
      ];
    }

    const vehicles = await Vehicle.find(filter).sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      source: 'mongodb',
      count: vehicles.length,
      data: vehicles
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Failed to fetch vehicles',
      error: error.message
    });
  }
};

/**
 * @desc    Get single vehicle by ID or Registration Number
 * @route   GET /api/vehicles/:id
 * @access  Public
 */
export const getVehicleById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!isDbConnected()) {
      const vehicle = memoryVehicles.find(
        v => v._id === id || v.regNumber.toUpperCase() === id.toUpperCase()
      );
      if (!vehicle) {
        return res.status(404).json({ success: false, message: `Vehicle not found with identifier: ${id}` });
      }
      return res.status(200).json({ success: true, source: 'in-memory', data: vehicle });
    }

    let vehicle;
    if (mongoose.Types.ObjectId.isValid(id)) {
      vehicle = await Vehicle.findById(id);
    }
    if (!vehicle) {
      vehicle = await Vehicle.findOne({ regNumber: id.toUpperCase() });
    }

    if (!vehicle) {
      return res.status(404).json({ success: false, message: `Vehicle not found with identifier: ${id}` });
    }

    return res.status(200).json({ success: true, source: 'mongodb', data: vehicle });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Failed to fetch vehicle', error: error.message });
  }
};

/**
 * @desc    Create / Register a new fleet vehicle
 * @route   POST /api/vehicles
 * @access  Public
 */
export const createVehicle = async (req, res) => {
  try {
    const { regNumber, makeModel, type, year, fuelType, status, baseStoreId, maxWeightKg, maxVolumeM3, maxPallets, coldStorageSupported, tempRange, dimensions, driver } = req.body;

    if (!regNumber || !makeModel || !maxWeightKg || !maxVolumeM3 || !maxPallets) {
      return res.status(400).json({ success: false, message: 'Please provide all required fields (regNumber, makeModel, maxWeightKg, maxVolumeM3, maxPallets)' });
    }

    if (!isDbConnected()) {
      const exists = memoryVehicles.some(v => v.regNumber.toUpperCase() === regNumber.trim().toUpperCase());
      if (exists) {
        return res.status(400).json({ success: false, message: `Vehicle with plate '${regNumber}' already exists in fleet.` });
      }

      const newVehicle = {
        _id: `vh-mem-${Date.now()}`,
        regNumber: regNumber.toUpperCase(),
        makeModel,
        type: type || 'Light Cargo Van',
        year: Number(year) || new Date().getFullYear(),
        fuelType: fuelType || 'Diesel Turbo',
        status: status || 'AVAILABLE',
        baseStoreId: baseStoreId || 'STR-01',
        maxWeightKg: Number(maxWeightKg),
        maxVolumeM3: Number(maxVolumeM3),
        maxPallets: Number(maxPallets),
        coldStorageSupported: Boolean(coldStorageSupported),
        tempRange: coldStorageSupported ? (tempRange || '-18°C to +4°C') : null,
        dimensions: dimensions || { lengthM: 4.5, widthM: 2.0, heightM: 2.1 },
        driver: driver || { name: '', phone: '', rating: 5.0, experienceYears: 0 },
        fuelLevelPercent: 100,
        createdAt: new Date().toISOString()
      };

      memoryVehicles.unshift(newVehicle);

      return res.status(201).json({
        success: true,
        source: 'in-memory',
        message: 'Vehicle registered successfully in temporary memory',
        data: newVehicle
      });
    }

    const existingVehicle = await Vehicle.findOne({ regNumber: regNumber?.trim().toUpperCase() });
    if (existingVehicle) {
      return res.status(400).json({ success: false, message: `Vehicle with registration plate '${regNumber}' already exists in fleet.` });
    }

    const newVehicle = new Vehicle({
      regNumber,
      makeModel,
      type: type || 'Light Cargo Van',
      year,
      fuelType: fuelType || 'Diesel Turbo',
      status: status || 'AVAILABLE',
      baseStoreId: baseStoreId || 'STR-01',
      maxWeightKg: Number(maxWeightKg),
      maxVolumeM3: Number(maxVolumeM3),
      maxPallets: Number(maxPallets),
      coldStorageSupported: Boolean(coldStorageSupported),
      tempRange: coldStorageSupported ? (tempRange || '-18°C to +4°C') : null,
      dimensions: dimensions || { lengthM: 4.5, widthM: 2.0, heightM: 2.1 },
      driver: driver || { name: '', phone: '', license: '', rating: 5.0, experienceYears: 0 }
    });

    const saved = await newVehicle.save();
    return res.status(201).json({ success: true, source: 'mongodb', message: 'Vehicle registered successfully', data: saved });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Failed to create vehicle', error: error.message });
  }
};

/**
 * @desc    Update an existing vehicle
 * @route   PUT /api/vehicles/:id
 * @access  Public
 */
export const updateVehicle = async (req, res) => {
  try {
    const { id } = req.params;

    if (!isDbConnected()) {
      const index = memoryVehicles.findIndex(v => v._id === id || v.regNumber.toUpperCase() === id.toUpperCase());
      if (index === -1) {
        return res.status(404).json({ success: false, message: `Vehicle not found with identifier: ${id}` });
      }
      memoryVehicles[index] = { ...memoryVehicles[index], ...req.body };
      return res.status(200).json({ success: true, source: 'in-memory', message: 'Vehicle updated successfully', data: memoryVehicles[index] });
    }

    let vehicle;
    if (mongoose.Types.ObjectId.isValid(id)) vehicle = await Vehicle.findById(id);
    if (!vehicle) vehicle = await Vehicle.findOne({ regNumber: id.toUpperCase() });

    if (!vehicle) {
      return res.status(404).json({ success: false, message: `Vehicle not found with identifier: ${id}` });
    }

    const updated = await Vehicle.findByIdAndUpdate(vehicle._id, { $set: req.body }, { new: true, runValidators: true });
    return res.status(200).json({ success: true, source: 'mongodb', message: 'Vehicle updated successfully', data: updated });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Failed to update vehicle', error: error.message });
  }
};

/**
 * @desc    Delete a vehicle from the fleet
 * @route   DELETE /api/vehicles/:id
 * @access  Public
 */
export const deleteVehicle = async (req, res) => {
  try {
    const { id } = req.params;

    if (!isDbConnected()) {
      const index = memoryVehicles.findIndex(v => v._id === id || v.regNumber.toUpperCase() === id.toUpperCase());
      if (index === -1) {
        return res.status(404).json({ success: false, message: `Vehicle not found with identifier: ${id}` });
      }
      const deleted = memoryVehicles.splice(index, 1)[0];
      return res.status(200).json({ success: true, source: 'in-memory', message: `Vehicle ${deleted.regNumber} deleted successfully` });
    }

    let vehicle;
    if (mongoose.Types.ObjectId.isValid(id)) vehicle = await Vehicle.findById(id);
    if (!vehicle) vehicle = await Vehicle.findOne({ regNumber: id.toUpperCase() });

    if (!vehicle) {
      return res.status(404).json({ success: false, message: `Vehicle not found with identifier: ${id}` });
    }

    if (vehicle.status === 'ON_TRIP') {
      return res.status(400).json({ success: false, message: 'Cannot delete a vehicle that is currently ON_TRIP.' });
    }

    await Vehicle.findByIdAndDelete(vehicle._id);
    return res.status(200).json({ success: true, source: 'mongodb', message: `Vehicle ${vehicle.regNumber} deleted successfully` });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Failed to delete vehicle', error: error.message });
  }
};
