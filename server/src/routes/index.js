import { Router } from "express";
import healthRoutes from "./healthRoutes.js";

const router = Router();

router.use("/health", healthRoutes);

// Team: mount your routes here (one line each), for example:
// import vehicleRoutes from "./vehicleRoutes.js";
// router.use("/vehicles", vehicleRoutes);   // Oditha  - Vehicle Management API
// router.use("/bookings", bookingRoutes);   // Hansani - Booking
// router.use("/trips", tripRoutes);         // Yasith / Oshani - Trip
// router.use("/dashboard", dashboardRoutes);// Lakshan - Dashboard / KPIs

export default router;
