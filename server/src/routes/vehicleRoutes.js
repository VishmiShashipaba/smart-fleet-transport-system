import express from 'express';
import {
  getActiveVehiclesCount,
  getAllVehicles,
  getVehicleById,
  createVehicle,
  updateVehicle,
  updateVehicleStatus,
  validateVehicleCapacity,
  deleteVehicle
} from '../controllers/vehicleController.js';

const router = express.Router();

// Sprint 1 & 2 KPI: Active Vehicles Count (placed before /:id)
router.get('/active-count', getActiveVehiclesCount);
router.get('/active/count', getActiveVehiclesCount);

// Root vehicle collection routes
router.route('/')
  .get(getAllVehicles)
  .post(createVehicle);

// Sprint 2 Specific Endpoints for Allocation & Validation
router.post('/:id/check-capacity', validateVehicleCapacity);
router.patch('/:id/status', updateVehicleStatus);

// Single vehicle item routes
router.route('/:id')
  .get(getVehicleById)
  .put(updateVehicle)
  .patch(updateVehicle)
  .delete(deleteVehicle);

export default router;
