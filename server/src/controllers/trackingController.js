import { sendSuccess } from "../utils/apiResponse.js";

export function createTrackingController({ trackingService } = {}) {
  if (
    !trackingService ||
    typeof trackingService.getVehicles !== "function" ||
    typeof trackingService.updateLocation !== "function"
  ) {
    throw new TypeError("trackingService methods must be provided.");
  }

  return {
    async getVehicles(request, response) {
      const vehicles = await trackingService.getVehicles();
      return sendSuccess(response, vehicles, "Live vehicle locations retrieved successfully");
    },

    async updateLocation(request, response) {
      const vehicle = await trackingService.updateLocation(request.body);
      return sendSuccess(response, vehicle, "Vehicle location updated successfully");
    },
  };
}
