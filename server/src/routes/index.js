
import { Router } from "express";
import healthRoutes from "./healthRoutes.js";
import authRoutes from "./authRoutes.js";
import bookingRoutes from "./bookingRoutes.js";
import tripRoutes from "./tripRoutes.js";
import tripReportRoutes from "./tripReportRoutes.js";
import trackingRoutes from "./trackingRoutes.js";

const router = Router();

// Health check
router.use("/health", healthRoutes);

// Authentication API
router.use("/auth", authRoutes);

// Booking Management API
router.use("/bookings", bookingRoutes);

// Trip Reports API
router.use("/trips", tripReportRoutes);

// Trip Management API
router.use("/trips", tripRoutes);

// Live Tracking API
router.use("/tracking", trackingRoutes);

export default router;
