const Dashboard = require("./models/Dashboard");
const { createDashboardController } = require("./controllers/dashboardController");
const { registerDashboardRoutes } = require("./routes/dashboardRoutes");
const { createDashboardService } = require("./services/dashboardService");
const dashboardKpi = require("./types/dashboardKpi");
const apiResponse = require("./utils/apiResponse");

module.exports = {
  Dashboard,
  createDashboardController,
  createDashboardService,
  dashboardKpi,
  apiResponse,
  registerDashboardRoutes,
};
