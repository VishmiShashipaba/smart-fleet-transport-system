
import tripService from "../services/tripServices.js";

// Create a new trip
export const createTrip = async (req, res, next) => {
  try {
    const trip = await tripService.createTrip(req.body);

    res.status(201).json({
      success: true,
      message: "Trip created successfully",
      data: trip,
    });
  } catch (error) {
    next(error);
  }
};

// Get all trips
export const getAllTrips = async (req, res, next) => {
  try {
    const filters = {};

    if (req.query.date) filters.date = req.query.date;
    if (req.query.status) filters.status = req.query.status;
    if (req.query.vehicleId) filters.vehicleId = req.query.vehicleId;

    const trips = await tripService.getAllTrips(filters);

    res.status(200).json({
      success: true,
      count: trips.length,
      data: trips,
    });
  } catch (error) {
    next(error);
  }
};

// Get trip by ID
export const getTripById = async (req, res, next) => {
  try {
    const trip = await tripService.getTripById(req.params.id);

    res.status(200).json({
      success: true,
      data: trip,
    });
  } catch (error) {
    next(error);
  }
};

// Update trip
export const updateTrip = async (req, res, next) => {
  try {
    const trip = await tripService.updateTrip(
      req.params.id,
      req.body
    );

    res.status(200).json({
      success: true,
      message: "Trip updated successfully",
      data: trip,
    });
  } catch (error) {
    next(error);
  }
};

// Delete trip
export const deleteTrip = async (req, res, next) => {
  try {
    await tripService.deleteTrip(req.params.id);

    res.status(200).json({
      success: true,
      message: "Trip deleted successfully",
    });
  } catch (error) {
    next(error);
  }
};

// Get today's trip count
export const getTodayTripsCount = async (req, res, next) => {
  try {
    const count = await tripService.getTodayTripsCount();

    res.status(200).json({
      success: true,
      data: {
        count,
      },
    });
  } catch (error) {
    next(error);
  }
};
