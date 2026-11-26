function toVehicleResponse(record) {
  const vehicle = typeof record.toObject === "function" ? record.toObject() : record;
  const lastUpdate = new Date(vehicle.lastUpdate);
  if (!Number.isFinite(lastUpdate.getTime())) {
    throw new TypeError("Tracking location has an invalid lastUpdate value.");
  }

  return {
    id: vehicle.vehicleId,
    plate: vehicle.plate,
    driver: vehicle.driver || "-",
    lat: vehicle.lat,
    lng: vehicle.lng,
    speed: vehicle.speed,
    lastUpdate: lastUpdate.toISOString(),
    delayMinutes: vehicle.delayMinutes || 0,
    trip: vehicle.trip || null,
  };
}

function invalidLocation(message) {
  const error = new TypeError(message);
  error.status = 400;
  return error;
}

function assertLocation(location) {
  if (!location || typeof location !== "object" || Array.isArray(location)) {
    throw invalidLocation("Location payload must be an object.");
  }

  const requiredText = ["vehicleId", "plate"];
  for (const field of requiredText) {
    if (typeof location[field] !== "string" || !location[field].trim()) {
      throw invalidLocation(`${field} must be a non-empty string.`);
    }
  }

  if (
    location.driver !== undefined &&
    typeof location.driver !== "string"
  ) {
    throw invalidLocation("driver must be a string.");
  }

  for (const [field, min, max] of [
    ["lat", -90, 90],
    ["lng", -180, 180],
    ["speed", 0, Number.MAX_VALUE],
    ["delayMinutes", 0, Number.MAX_VALUE],
  ]) {
    if (
      location[field] !== undefined &&
      (typeof location[field] !== "number" ||
        !Number.isFinite(location[field]) ||
        location[field] < min ||
        location[field] > max)
    ) {
      throw invalidLocation(`${field} must be a valid number.`);
    }
  }

  if (location.lat === undefined || location.lng === undefined || location.speed === undefined) {
    throw invalidLocation("lat, lng, and speed are required.");
  }

  if (
    location.lastUpdate !== undefined &&
    Number.isNaN(new Date(location.lastUpdate).getTime())
  ) {
    throw invalidLocation("lastUpdate must be a valid date.");
  }

  if (
    location.trip !== undefined &&
    location.trip !== null &&
    (typeof location.trip !== "object" || Array.isArray(location.trip))
  ) {
    throw invalidLocation("trip must be an object or null.");
  }

  if (location.trip && !Array.isArray(location.trip.stops)) {
    throw invalidLocation("trip.stops must be an array.");
  }
  if (
    location.trip?.progress !== undefined &&
    (!Number.isFinite(location.trip.progress) ||
      location.trip.progress < 0 ||
      location.trip.progress > 100)
  ) {
    throw invalidLocation("trip.progress must be between 0 and 100.");
  }
}

export function createTrackingService({ getModel } = {}) {
  if (typeof getModel !== "function") {
    throw new TypeError("getModel must be a function.");
  }

  function getLocationModel() {
    const model = getModel();
    if (
      !model ||
      typeof model.find !== "function" ||
      typeof model.findOneAndUpdate !== "function"
    ) {
      const error = new Error("Tracking location data source is unavailable.");
      error.status = 503;
      throw error;
    }
    return model;
  }

  return {
    async getVehicles() {
      const model = getLocationModel();
      const records = await model.find({}).sort({ vehicleId: 1 }).lean().exec();
      if (!Array.isArray(records)) {
        throw new TypeError("Tracking location query returned invalid data.");
      }
      return records.map(toVehicleResponse);
    },

    async updateLocation(location) {
      assertLocation(location);
      const model = getLocationModel();
      const update = {
        vehicleId: location.vehicleId.trim(),
        plate: location.plate.trim(),
        driver: location.driver?.trim() || "-",
        lat: location.lat,
        lng: location.lng,
        speed: location.speed,
        lastUpdate: location.lastUpdate ? new Date(location.lastUpdate) : new Date(),
        delayMinutes: location.delayMinutes ?? 0,
        trip: location.trip ?? null,
      };

      const saved = await model.findOneAndUpdate(
        { vehicleId: update.vehicleId },
        { $set: update },
        { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true }
      );
      if (!saved) {
        throw new Error("Tracking location could not be saved.");
      }
      return toVehicleResponse(saved);
    },
  };
}
