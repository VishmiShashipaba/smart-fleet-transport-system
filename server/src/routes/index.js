import { Router } from "express";
import dashboardRoutes from "./dashboardRoutes.js";
import healthRoutes from "./healthRoutes.js";
import trackingRoutes from "./trackingRoutes.js";

const router = Router();

router.use("/health", healthRoutes);
router.use("/dashboard", dashboardRoutes);
router.use("/tracking", trackingRoutes);

export default router;
