import { Router } from "express";

import {
  createBooking,
  getAllBookings,
  getBookingById,
  updateBooking,
  deleteBooking,
  getPendingBookingsCount,
} from "../controllers/bookingController.js";

const router = Router();

// Pending bookings count
router.get("/pending/count", getPendingBookingsCount);

// Create booking
router.post("/", createBooking);

// Get all bookings
router.get("/", getAllBookings);

// Get booking by ID
router.get("/:id", getBookingById);

// Update booking
router.put("/:id", updateBooking);

// Delete booking
router.delete("/:id", deleteBooking);

export default router;