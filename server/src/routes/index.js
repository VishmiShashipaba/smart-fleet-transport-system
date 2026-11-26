import { Router } from "express";
import healthRoutes from "./healthRoutes.js";
import bookingRoutes from "./bookingRoutes.js";
import tripRoutes from "./tripRoutes.js";
import tripReportRoutes from "./tripReportRoutes.js";

const router = Router();

// Health check
router.use("/health", healthRoutes);

// Booking Management API
router.use("/bookings", bookingRoutes);

// Trip Management API
router.use("/trips", tripRoutes);

// Trip Reports API
router.use("/trips", tripReportRoutes);

export default router;
