import { Router } from "express";
import mongoose from "mongoose";
import "../models/TrackingLocation.js";
import { createTrackingController } from "../controllers/trackingController.js";
import { requireTrackingToken } from "../middleware/requireTrackingToken.js";
import { createTrackingService } from "../services/trackingService.js";

const router = Router();
const trackingService = createTrackingService({
  getModel: () => mongoose.models.TrackingLocation,
});
const trackingController = createTrackingController({ trackingService });

router.get("/vehicles", trackingController.getVehicles);
router.post("/locations", requireTrackingToken, trackingController.updateLocation);

export default router;
