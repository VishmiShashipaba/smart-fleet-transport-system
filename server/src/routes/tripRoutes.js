import { Router } from 'express';
import {
  getAllTrips,
  getTripById,
  createTrip,
  updateTrip,
  deleteTrip,
  updateTripStatus,
  verifyGoodsHandover,
  getTodayTripsCount,
  getTodayTripsStats,
  getBaySchedule,
} from '../controllers/tripController.js';

const router = Router();

// ── Specific Query & Stats Endpoints (Defined first so :id doesn't catch them)
router.get('/today/count', getTodayTripsCount);
router.get('/stats/today', getTodayTripsStats);
router.get('/schedule/bays', getBaySchedule);

// ── Standard CRUD & Collection Operations
router.get('/', getAllTrips);
router.post('/', createTrip);

// ── Single Trip Operations
router.get('/:id', getTripById);
router.put('/:id', updateTrip);
router.delete('/:id', deleteTrip);

// ── Action Endpoints (Status changes & Goods Handover verification)
router.patch('/:id/status', updateTripStatus);
router.patch('/:id/handover', verifyGoodsHandover);

export default router;
