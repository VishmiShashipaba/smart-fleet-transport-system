// tripReportRoutes.js
// Backend Sprint 2 – Delayed Trips API · Completed Trips API (Oshani)
//
// Mount in the main app BEFORE the general trip routes, so "/delayed" is not
// mistaken for a trip id ("/:id"):
//
//   app.use("/api/trips", require("./routes/tripReportRoutes"));
//   app.use("/api/trips", require("./routes/tripRoutes"));   // Yasith - Trip API
//
// Login / role checks can be added here when the auth middleware is ready.

const express = require("express");
const { tripReportController: c } = require("../controllers/tripReportController");

const router = express.Router();

router.get("/delayed", c.listDelayed);
router.get("/delayed/count", c.countDelayed);
router.get("/completed", c.listCompleted);
router.get("/completed/count", c.countCompleted);

module.exports = router;
