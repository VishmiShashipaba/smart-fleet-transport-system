import { createDashboardData } from "../types/dashboardKpi.js";

class Dashboard {
  constructor({ bookings, vehicles, trips }) {
    this.data = createDashboardData({ bookings, vehicles, trips });
  }

  toJSON() {
    return this.data;
  }
}

export default Dashboard;
