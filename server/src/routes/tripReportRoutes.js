// tripReportRoutes.js
// Backend Sprint 2 ΓÇô Delayed Trips API ┬╖ Completed Trips API (Oshani)
//
// Mounted in routes/index.js at /trips, BEFORE the general trip CRUD routes,
// so "/delayed" and "/completed" are never mistaken for a trip id.

import { Router } from "express";
import { tripReportController as c } from "../controllers/tripReportController.js";

const router = Router();

router.get("/delayed", c.listDelayed);
router.get("/delayed/count", c.countDelayed);
router.get("/completed", c.listCompleted);
router.get("/completed/count", c.countCompleted);

export default router;
