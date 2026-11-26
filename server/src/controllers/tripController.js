import tripService from '../services/tripService.js';
import { sendSuccess, sendError } from '../utils/apiResponse.js';

export const getAllTrips = async (req, res, next) => {
  try {
    const result = await tripService.getAllTrips(req.query);
    return sendSuccess(res, result, 'Trips retrieved successfully');
  } catch (err) {
    next(err);
  }
};

export const getTripById = async (req, res, next) => {
  try {
    const trip = await tripService.getTripById(req.params.id);
    return sendSuccess(res, trip, 'Trip details retrieved successfully');
  } catch (err) {
    next(err);
  }
};

export const createTrip = async (req, res, next) => {
  try {
    const trip = await tripService.createTrip(req.body);
    return sendSuccess(res, trip, 'Trip created successfully', 201);
  } catch (err) {
    next(err);
  }
};

export const updateTrip = async (req, res, next) => {
  try {
    const updated = await tripService.updateTrip(req.params.id, req.body);
    return sendSuccess(res, updated, 'Trip updated successfully');
  } catch (err) {
    next(err);
  }
};

export const deleteTrip = async (req, res, next) => {
  try {
    const result = await tripService.deleteTrip(req.params.id);
    return sendSuccess(res, result, 'Trip deleted successfully');
  } catch (err) {
    next(err);
  }
};

export const updateTripStatus = async (req, res, next) => {
  try {
    const { status, ...meta } = req.body;
    if (!status) {
      return sendError(res, 'status is required in request body', 400);
    }
    const updated = await tripService.updateTripStatus(req.params.id, status, meta);
    return sendSuccess(res, updated, `Trip status updated to ${status}`);
  } catch (err) {
    next(err);
  }
};

export const verifyGoodsHandover = async (req, res, next) => {
  try {
    const updated = await tripService.verifyGoodsHandover(req.params.id, req.body);
    return sendSuccess(
      res,
      updated,
      req.body.releaseTruck
        ? 'Goods verified and truck released successfully'
        : 'Goods handover checklist updated successfully'
    );
  } catch (err) {
    next(err);
  }
};

/**
 * Sprint 2 Core Allocated Task: Today's Trips Count
 * GET /api/trips/today/count
 */
export const getTodayTripsCount = async (req, res, next) => {
  try {
    const counts = await tripService.getTodayTripsCount(req.query.date);
    return sendSuccess(res, counts, "Today's trips count retrieved successfully");
  } catch (err) {
    next(err);
  }
};

/**
 * Detailed Dashboard KPI Stats for today
 * GET /api/trips/stats/today
 */
export const getTodayTripsStats = async (req, res, next) => {
  try {
    const stats = await tripService.getTodayTripsCount(req.query.date);
    return sendSuccess(res, stats, "Today's trip statistics retrieved successfully");
  } catch (err) {
    next(err);
  }
};

/**
 * Bay Availability Timeline
 * GET /api/trips/schedule/bays
 */
export const getBaySchedule = async (req, res, next) => {
  try {
    const schedule = await tripService.getBaySchedule(req.query.date, req.query.facility);
    return sendSuccess(res, schedule, 'Dock bay schedule retrieved successfully');
  } catch (err) {
    next(err);
  }
};
