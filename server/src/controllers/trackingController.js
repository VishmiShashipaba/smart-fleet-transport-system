
import trackingService from "../services/trackingService.js";
import asyncHandler from "../utils/asyncHandler.js";

export const getLiveVehicles = asyncHandler(async (req, res) => {
  const vehicles = await trackingService.getLiveVehicles();

  res.status(200).json({
    success: true,
    count: vehicles.length,
    data: vehicles,
  });
});
