import express from 'express';
import {
  getActiveVehiclesCount,
  getAllVehicles,
  getVehicleById,
  createVehicle,
  updateVehicle,
  deleteVehicle
} from '../controllers/vehicleController.js';

const router = express.Router();

// Sprint 1 Feature: Active Vehicles Count (placed before /:id)
router.get('/active-count', getActiveVehiclesCount);
router.get('/active/count', getActiveVehiclesCount);

// Vehicle CRUD routes
router.route('/')
  .get(getAllVehicles)
  .post(createVehicle);

router.route('/:id')
  .get(getVehicleById)
  .put(updateVehicle)
  .patch(updateVehicle)
  .delete(deleteVehicle);

export default router;
