const DASHBOARD_API_PREFIX = "/api";
const DASHBOARD_SUMMARY_PATH = `${DASHBOARD_API_PREFIX}/dashboard/summary`;

function registerDashboardRoutes(
  router,
  dashboardController,
  { apiPrefix = DASHBOARD_API_PREFIX } = {}
) {
  if (!router || typeof router.get !== "function") {
    throw new TypeError("router.get must be provided.");
  }

  if (typeof apiPrefix !== "string" || apiPrefix.trim() === "") {
    throw new TypeError("apiPrefix must be a non-empty string.");
  }

  if (
    !dashboardController ||
    typeof dashboardController.getSummary !== "function"
  ) {
    throw new TypeError("dashboardController.getSummary must be provided.");
  }

  const normalizedPrefix = apiPrefix.startsWith("/")
    ? apiPrefix.replace(/\/$/, "")
    : `/${apiPrefix.replace(/\/$/, "")}`;

  router.get(
    `${normalizedPrefix}/dashboard/summary`,
    dashboardController.getSummary.bind(dashboardController)
  );

  return router;
}

module.exports = {
  DASHBOARD_SUMMARY_PATH,
  registerDashboardRoutes,
};
