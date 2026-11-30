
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
  const requiredFields = [
    "requester",
    "store",
    "pickupLocation",
    "destination",
    "date",
    "time",
  ];

  for (const field of requiredFields) {
    if (!bookingData[field]) {
      const error = new Error(`${field} is required`);
      error.statusCode = 400;
      throw error;
    }
  }

  const cargoRequiredKg = Number(bookingData.cargoRequiredKg ?? 0);

  if (!Number.isFinite(cargoRequiredKg) || cargoRequiredKg < 0) {
    const error = new Error("Cargo weight must be zero or greater");
    error.statusCode = 400;
    throw error;
  }

  const data = {
    ...bookingData,
    cargoRequiredKg,
    vehicle: bookingData.vehicle?.trim() || "Not Assigned",
  };

  return await bookingRepository.create(data);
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

  const allowedFields = [
    "requester",
    "store",
    "pickupLocation",
    "destination",
    "date",
    "time",
    "cargoRequiredKg",
    "vehicle",
    "status",
  ];

  const filteredData = {};

  for (const field of allowedFields) {
    if (updateData[field] !== undefined) {
      filteredData[field] = updateData[field];
    }
  }

  if (
    filteredData.status &&
    !BOOKING_STATUSES.includes(filteredData.status)
  ) {
    const error = new Error("Invalid booking status");
    error.statusCode = 400;
    throw error;
  }

  if (filteredData.cargoRequiredKg !== undefined) {
    const cargo = Number(filteredData.cargoRequiredKg);

    if (!Number.isFinite(cargo) || cargo < 0) {
      const error = new Error("Cargo weight must be zero or greater");
      error.statusCode = 400;
      throw error;
    }

    filteredData.cargoRequiredKg = cargo;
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
