
import { Router } from "express";
import { getLiveVehicles } from "../controllers/trackingController.js";

const router = Router();

router.get("/vehicles", getLiveVehicles);

export default router;
