const { createDashboardKpi } = require("../types/dashboardKpi");

/**
 * An in-memory dashboard snapshot. KPI values should be derived from the
 * Vehicle, Booking, and Trip modules by a future dashboard service.
 */
class Dashboard {
  constructor(kpis = {}) {
    this.kpis = Object.freeze(createDashboardKpi(kpis));
  }

  getKpis() {
    return Object.freeze({ ...this.kpis });
  }

  toJSON() {
    return this.getKpis();
  }
}

module.exports = Dashboard;
