import { Router } from "express";
import Trip from "../models/Trip.js";

const router = Router();

// Get all trips
router.get("/", async (req, res, next) => {
  try {
    const trips = await Trip.find().sort({ createdAt: -1 });

    res.json({
      success: true,
      data: trips,
    });
  } catch (error) {
    next(error);
  }
});

export default router;
