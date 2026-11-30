
import mongoose from "mongoose";
import tripRepository from "../repositories/tripRepository.js";

const TRIP_STATUSES = [
  "Planned",
  "In progress",
  "Completed",
  "Cancelled",
];

const ALLOWED_FIELDS = [
  "date",
  "departureTime",
  "arrivalTime",
  "origin",
  "destination",
  "vehicleId",
  "bookingId",
  "status",
  "color",
];

const validateTripData = (data) => {
  const requiredFields = [
    "date",
    "departureTime",
    "arrivalTime",
    "origin",
    "destination",
    "vehicleId",
  ];

  for (const field of requiredFields) {
    if (!data[field]) {
      const error = new Error(`${field} is required`);
      error.statusCode = 400;
      throw error;
    }
  }

  if (!/^\d{4}-\d{2}-\d{2}$/.test(data.date)) {
    const error = new Error("Invalid trip date format. Use YYYY-MM-DD");
    error.statusCode = 400;
    throw error;
  }

  const departure = data.departureTime;
  const arrival = data.arrivalTime;

  if (
    !/^([01]\d|2[0-3]):[0-5]\d$/.test(departure) ||
    !/^([01]\d|2[0-3]):[0-5]\d$/.test(arrival)
  ) {
    const error = new Error("Invalid time format. Use HH:mm");
    error.statusCode = 400;
    throw error;
  }

  if (arrival <= departure) {
    const error = new Error(
      "Arrival time must be later than departure time"
    );
    error.statusCode = 400;
    throw error;
  }

  if (
    data.origin.trim().toLowerCase() ===
    data.destination.trim().toLowerCase()
  ) {
    const error = new Error("Origin and destination must be different");
    error.statusCode = 400;
    throw error;
  }

  if (!TRIP_STATUSES.includes(data.status || "Planned")) {
    const error = new Error("Invalid trip status");
    error.statusCode = 400;
    throw error;
  }
};

const createTrip = async (tripData) => {
  validateTripData({
    ...tripData,
    status: tripData.status || "Planned",
  });

  const newTrip = {
    ...tripData,
    origin: tripData.origin.trim(),
    destination: tripData.destination.trim(),
    route: `${tripData.origin.trim()} - ${tripData.destination.trim()}`,
    status: tripData.status || "Planned",
  };

  return await tripRepository.create(newTrip);
};

const getAllTrips = async (filters = {}) => {
  return await tripRepository.findAll(filters);
};

const getTripById = async (id) => {
  if (!mongoose.isValidObjectId(id)) {
    const error = new Error("Invalid trip ID");
    error.statusCode = 400;
    throw error;
  }

  const trip = await tripRepository.findById(id);

  if (!trip) {
    const error = new Error("Trip not found");
    error.statusCode = 404;
    throw error;
  }

  return trip;
};

const updateTrip = async (id, updateData) => {
  const existingTrip = await getTripById(id);

  const filteredData = {};

  for (const field of ALLOWED_FIELDS) {
    if (updateData[field] !== undefined) {
      filteredData[field] = updateData[field];
    }
  }

  const updatedValues = {
    ...existingTrip.toObject(),
    ...filteredData,
  };

  validateTripData(updatedValues);

  if (filteredData.status === "In progress" && !existingTrip.actualStart) {
    filteredData.actualStart = new Date();
  }

  if (filteredData.status === "Completed") {
    if (!existingTrip.actualStart && !filteredData.actualStart) {
      filteredData.actualStart = new Date();
    }

    if (!existingTrip.actualEnd) {
      filteredData.actualEnd = new Date();
    }
  }

  if (filteredData.status === "Planned") {
    filteredData.actualStart = null;
    filteredData.actualEnd = null;
  }

  if (
    filteredData.origin !== undefined ||
    filteredData.destination !== undefined
  ) {
    const origin = updatedValues.origin.trim();
    const destination = updatedValues.destination.trim();
    filteredData.route = `${origin} - ${destination}`;
  }

  return await tripRepository.updateById(id, filteredData);
};

const deleteTrip = async (id) => {
  const trip = await getTripById(id);
  return await tripRepository.deleteById(trip._id);
};

const getTodayTripsCount = async () => {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Colombo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());

  const date = `${parts.find((p) => p.type === "year").value}-${parts.find((p) => p.type === "month").value}-${parts.find((p) => p.type === "day").value}`;

  return await tripRepository.countByDate(date);
};

const tripService = {
  createTrip,
  getAllTrips,
  getTripById,
  updateTrip,
  deleteTrip,
  getTodayTripsCount,
};

export default tripService;
