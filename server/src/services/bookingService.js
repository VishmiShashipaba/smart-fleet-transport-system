import mongoose from "mongoose";
import bookingRepository from "../repositories/bookingRepository.js";

const BOOKING_STATUSES = [
  "Pending",
  "Approved",
  "Vehicle Assigned",
  "In Transit",
  "Completed",
  "Rejected",
];

const createBooking = async (bookingData) => {
  // Validate required fields
  const requiredFields = [
    "requester",
    "store",
    "pickupLocation",
    "destination",
    "date",
    "time",
    "vehicle",
  ];

  for (const field of requiredFields) {
    if (!bookingData[field]) {
      const error = new Error(`${field} is required`);
      error.statusCode = 400;
      throw error;
    }
  }

  // Create booking
  return await bookingRepository.create(bookingData);
};

const getAllBookings = async (filters = {}) => {
  return await bookingRepository.findAll(filters);
};

const getBookingById = async (id) => {
  if (!mongoose.isValidObjectId(id)) {
    const error = new Error("Invalid booking ID");
    error.statusCode = 400;
    throw error;
  }

  const booking = await bookingRepository.findById(id);

  if (!booking) {
    const error = new Error("Booking not found");
    error.statusCode = 404;
    throw error;
  }

  return booking;
};

const updateBooking = async (id, updateData) => {
  if (!mongoose.isValidObjectId(id)) {
    const error = new Error("Invalid booking ID");
    error.statusCode = 400;
    throw error;
  }

  const existingBooking = await bookingRepository.findById(id);

  if (!existingBooking) {
    const error = new Error("Booking not found");
    error.statusCode = 404;
    throw error;
  }

  // Only allow these fields to be updated
  const allowedFields = [
    "requester",
    "store",
    "pickupLocation",
    "destination",
    "date",
    "time",
    "vehicle",
    "status",
  ];

  const filteredData = {};

  for (const field of allowedFields) {
    if (updateData[field] !== undefined) {
      filteredData[field] = updateData[field];
    }
  }

  // Validate status
  if (
    filteredData.status &&
    !BOOKING_STATUSES.includes(filteredData.status)
  ) {
    const error = new Error("Invalid booking status");
    error.statusCode = 400;
    throw error;
  }

  return await bookingRepository.updateById(id, filteredData);
};

const deleteBooking = async (id) => {
  if (!mongoose.isValidObjectId(id)) {
    const error = new Error("Invalid booking ID");
    error.statusCode = 400;
    throw error;
  }

  const booking = await bookingRepository.findById(id);

  if (!booking) {
    const error = new Error("Booking not found");
    error.statusCode = 404;
    throw error;
  }

  return await bookingRepository.deleteById(id);
};

const getPendingBookingsCount = async () => {
  return await bookingRepository.countByStatus("Pending");
};

const bookingService = {
  createBooking,
  getAllBookings,
  getBookingById,
  updateBooking,
  deleteBooking,
  getPendingBookingsCount,
};

export default bookingService;