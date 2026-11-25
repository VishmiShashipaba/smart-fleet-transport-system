import { Router } from "express";
import dashboardRoutes from "./dashboardRoutes.js";
import healthRoutes from "./healthRoutes.js";

const router = Router();

router.use("/health", healthRoutes);
router.use("/dashboard", dashboardRoutes);

export default router;
