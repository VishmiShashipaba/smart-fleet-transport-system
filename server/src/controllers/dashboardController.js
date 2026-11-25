import { sendSuccess } from "../utils/apiResponse.js";

export function createDashboardController({ dashboardService } = {}) {
  if (!dashboardService || typeof dashboardService.getSummary !== "function") {
    throw new TypeError("dashboardService.getSummary must be provided.");
  }

  return {
    async getSummary(request, response, next) {
      try {
        return sendSuccess(response, await dashboardService.getSummary());
      } catch (error) {
        return next(error);
      }
    },
  };
}
