import { Router } from "express";
import healthRoutes from "./healthRoutes.js";
import bookingRoutes from "./bookingRoutes.js";

const router = Router();

// Health check
router.use("/health", healthRoutes);

// Booking Management API
router.use("/bookings", bookingRoutes);

export default router;