/**
 * ============================================================================
 *  Trip Status Constants
 *  Owner: Oshani  |  Backend Sprint 1 - Trip Status Logic
 * ============================================================================
 *
 *  This file is the single place where trip and stop statuses are defined.
 *  Every other file (models, services, APIs) imports from here, so a status
 *  name is never typed by hand in two different places.
 */

/** All possible statuses of a trip. */
export const TRIP_STATUS = Object.freeze({
  PLANNED: "PLANNED", // created by the admin, not started yet
  IN_PROGRESS: "IN_PROGRESS", // the driver has started the trip
  COMPLETED: "COMPLETED", // every stop is finished
  CANCELLED: "CANCELLED", // cancelled by the admin before it started
});

/** All possible statuses of one stop inside a trip. */
export const STOP_STATUS = Object.freeze({
  PENDING: "PENDING", // the vehicle has not reached this stop yet
  ARRIVED: "ARRIVED", // the vehicle is at the store, loading / unloading
  COMPLETED: "COMPLETED", // work at this stop is done
  SKIPPED: "SKIPPED", // the stop could not be served (store closed, etc.)
});

/**
 * Which status changes are allowed.
 * Example: a PLANNED trip can become IN_PROGRESS or CANCELLED,
 * but a COMPLETED trip can never change again.
 */
export const ALLOWED_TRIP_TRANSITIONS = Object.freeze({
  [TRIP_STATUS.PLANNED]: [TRIP_STATUS.IN_PROGRESS, TRIP_STATUS.CANCELLED],
  [TRIP_STATUS.IN_PROGRESS]: [TRIP_STATUS.COMPLETED],
  [TRIP_STATUS.COMPLETED]: [],
  [TRIP_STATUS.CANCELLED]: [],
});

/** Stop statuses that mean "nothing more to do at this stop". */
export const FINISHED_STOP_STATUSES = Object.freeze([STOP_STATUS.COMPLETED, STOP_STATUS.SKIPPED]);

/** Trips that are still "live" and can become delayed. */
export const ACTIVE_TRIP_STATUSES = Object.freeze([TRIP_STATUS.PLANNED, TRIP_STATUS.IN_PROGRESS]);

/**
 * Delay rules (default values - can be overridden from .env).
 *  - GRACE_MINUTES: a trip that is late by this many minutes or less is still "on time".
 *  - Severity levels help the dashboard colour delayed trips.
 */
export const DELAY_RULES = Object.freeze({
  GRACE_MINUTES: 10,
  MODERATE_FROM_MINUTES: 30, // more than 30 min late  -> MODERATE
  SEVERE_FROM_MINUTES: 60, // more than 60 min late  -> SEVERE
});

export const DELAY_SEVERITY = Object.freeze({
  NONE: "NONE",
  MINOR: "MINOR",
  MODERATE: "MODERATE",
  SEVERE: "SEVERE",
});
