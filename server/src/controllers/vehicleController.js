import {
  fetchActiveVehiclesCount,
  fetchAllVehicles,
  findVehicleById,
  registerVehicle,
  modifyVehicle,
  updateStatusService,
  removeVehicle,
  validateCapacityService
} from '../services/vehicleService.js';

/**
 * Helper to handle errors gracefully with proper HTTP status codes
 */
const handleError = (res, error, defaultMessage = 'Internal Server Error') => {
  // MongoDB duplicate key error (code 11000)
  if (error.code === 11000 || error.message?.includes('duplicate key')) {
    return res.status(400).json({
      success: false,
      message: 'A vehicle with this registration plate already exists in the fleet.'
    });
  }

  // Mongoose validation or casting error
  if (error.name === 'ValidationError') {
    const messages = Object.values(error.errors || {}).map(e => e.message);
    return res.status(400).json({
      success: false,
      message: messages.join(' ') || 'Validation error'
    });
  }

  if (error.name === 'CastError') {
    return res.status(400).json({
      success: false,
      message: `Invalid format for identifier: ${error.value}`
    });
  }

  // User/Business Logic validation errors
  return res.status(400).json({
    success: false,
    message: error.message || defaultMessage
  });
};

/**
 * @desc    Get count of active vehicles (Sprint 1, 2, 3 Feature)
 * @route   GET /api/vehicles/active-count
 */
export const getActiveVehiclesCount = async (req, res) => {
  try {
    const { baseStoreId } = req.query;
    const result = await fetchActiveVehiclesCount(baseStoreId);
    return res.status(200).json({
      success: true,
      source: result.source,
      data: {
        activeCount: result.activeCount,
        breakdown: result.breakdown
      }
    });
  } catch (error) {
    return handleError(res, error, 'Failed to retrieve active vehicles count');
  }
};

/**
 * @desc    Get all vehicles (with query filtering, search, sorting)
 * @route   GET /api/vehicles
 */
export const getAllVehicles = async (req, res) => {
  try {
    const result = await fetchAllVehicles(req.query);
    return res.status(200).json({
      success: true,
      source: result.source,
      count: result.count,
      data: result.data
    });
  } catch (error) {
    return handleError(res, error, 'Failed to fetch vehicles');
  }
};

/**
 * @desc    Get single vehicle by ID or Registration Number
 * @route   GET /api/vehicles/:id
 */
export const getVehicleById = async (req, res) => {
  try {
    const { id } = req.params;
    const vehicle = await findVehicleById(id);

    if (!vehicle) {
      return res.status(404).json({
        success: false,
        message: `Vehicle not found with identifier: ${id}`
      });
    }

    return res.status(200).json({
      success: true,
      data: vehicle
    });
  } catch (error) {
    return handleError(res, error, 'Failed to fetch vehicle');
  }
};

/**
 * @desc    Create / Register a new fleet vehicle
 * @route   POST /api/vehicles
 */
export const createVehicle = async (req, res) => {
  try {
    const { regNumber, makeModel, maxWeightKg, maxVolumeM3, maxPallets } = req.body;

    if (!regNumber || !makeModel || !maxWeightKg || !maxVolumeM3 || !maxPallets) {
      return res.status(400).json({
        success: false,
        message: 'Mandatory fields missing: regNumber, makeModel, maxWeightKg, maxVolumeM3, maxPallets are required.'
      });
    }

    const result = await registerVehicle(req.body);
    return res.status(201).json({
      success: true,
      source: result.source,
      message: 'Vehicle registered successfully in fleet',
      data: result.data
    });
  } catch (error) {
    return handleError(res, error, 'Failed to register vehicle');
  }
};

/**
 * @desc    Update an existing vehicle
 * @route   PUT /api/vehicles/:id
 */
export const updateVehicle = async (req, res) => {
  try {
    const { id } = req.params;
    const result = await modifyVehicle(id, req.body);

    if (!result) {
      return res.status(404).json({
        success: false,
        message: `Vehicle not found with identifier: ${id}`
      });
    }

    return res.status(200).json({
      success: true,
      source: result.source,
      message: 'Vehicle updated successfully',
      data: result.data
    });
  } catch (error) {
    return handleError(res, error, 'Failed to update vehicle');
  }
};

/**
 * @desc    Update Vehicle Status (Trip Allocation & Dispatch)
 * @route   PATCH /api/vehicles/:id/status
 */
export const updateVehicleStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, currentTrip } = req.body;

    if (!status) {
      return res.status(400).json({
        success: false,
        message: 'Status field is required (AVAILABLE, ON_TRIP, MAINTENANCE, RESERVED)'
      });
    }

    const result = await updateStatusService(id, status, currentTrip);

    if (!result) {
      return res.status(404).json({
        success: false,
        message: `Vehicle not found with identifier: ${id}`
      });
    }

    return res.status(200).json({
      success: true,
      source: result.source,
      message: `Vehicle status changed to ${status.toUpperCase()}`,
      data: result.data
    });
  } catch (error) {
    return handleError(res, error, 'Failed to update vehicle status');
  }
};

/**
 * @desc    Capacity Validation Engine
 * @route   POST /api/vehicles/:id/check-capacity
 */
export const validateVehicleCapacity = async (req, res) => {
  try {
    const { id } = req.params;
    const { weightKg, volumeM3, pallets, requiresColdStorage } = req.body;

    const validation = await validateCapacityService(id, {
      weightKg: Number(weightKg) || 0,
      volumeM3: Number(volumeM3) || 0,
      pallets: Number(pallets) || 0,
      requiresColdStorage: Boolean(requiresColdStorage)
    });

    if (!validation) {
      return res.status(404).json({
        success: false,
        message: `Vehicle not found with identifier: ${id}`
      });
    }

    return res.status(200).json({
      success: true,
      data: validation
    });
  } catch (error) {
    return handleError(res, error, 'Failed to perform capacity validation');
  }
};

/**
 * @desc    Delete a vehicle from the fleet
 * @route   DELETE /api/vehicles/:id
 */
export const deleteVehicle = async (req, res) => {
  try {
    const { id } = req.params;
    const result = await removeVehicle(id);

    if (!result) {
      return res.status(404).json({
        success: false,
        message: `Vehicle not found with identifier: ${id}`
      });
    }

    return res.status(200).json({
      success: true,
      source: result.source,
      message: `Vehicle ${result.data.regNumber} deleted successfully from fleet`
    });
  } catch (error) {
    return handleError(res, error, 'Failed to delete vehicle');
  }
};
