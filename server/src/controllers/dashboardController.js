const {
  sendError,
  sendSuccess,
} = require("../utils/apiResponse");

function createDashboardController({ dashboardService } = {}) {
  if (!dashboardService || typeof dashboardService.getSummary !== "function") {
    throw new TypeError("dashboardService.getSummary must be provided.");
  }

  return {
    async getSummary(request, response, next) {
      try {
        const summary = await dashboardService.getSummary();
        return sendSuccess(response, summary);
      } catch (error) {
        if (typeof next === "function") {
          return next(error);
        }

        return sendError(response);
      }
    },
  };
}

module.exports = {
  createDashboardController,
};
