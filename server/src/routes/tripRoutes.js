
import { Router } from "express";

import {
  createTrip,
  getAllTrips,
  getTripById,
  updateTrip,
  deleteTrip,
  getTodayTripsCount,
} from "../controllers/tripController.js";

const router = Router();

// Today's trip count
router.get("/today/count", getTodayTripsCount);

// Create trip
router.post("/", createTrip);

// Get all trips
router.get("/", getAllTrips);

// Get trip by ID
router.get("/:id", getTripById);

// Update trip
router.put("/:id", updateTrip);

// Delete trip
router.delete("/:id", deleteTrip);

export default router;
