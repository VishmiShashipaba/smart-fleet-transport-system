import { Router } from "express";
import mongoose from "mongoose";
import { createDashboardController } from "../controllers/dashboardController.js";
import { createDashboardService } from "../services/dashboardService.js";

const router = Router();
const dashboardService = createDashboardService({
  getModels: () => mongoose.models,
});
const dashboardController = createDashboardController({ dashboardService });

router.get("/summary", dashboardController.getSummary);

export default router;
