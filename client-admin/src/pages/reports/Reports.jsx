
import { useMemo, useState } from 'react';

const tripData = [
  { id: 'TR-101', route: 'Colombo - Kandy', vehicle: 'WP CAB 4821', driver: 'N. Perera', date: '2026-11-17', duration: '3h 20m', status: 'Completed' },
  { id: 'TR-102', route: 'Kandy - Galle', vehicle: 'WP CAR 1924', driver: 'S. Fernando', date: '2026-11-17', duration: '4h 10m', status: 'Delayed' },
  { id: 'TR-103', route: 'Colombo - Galle', vehicle: 'WP VAN 7832', driver: 'A. Silva', date: '2026-11-16', duration: '2h 45m', status: 'Completed' },
  { id: 'TR-104', route: 'Negombo - Colombo', vehicle: 'WP CAB 5512', driver: 'D. Perera', date: '2026-11-16', duration: '1h 15m', status: 'In Progress' },
  { id: 'TR-105', route: 'Colombo - Matara', vehicle: 'WP BUS 9012', driver: 'K. Kumara', date: '2026-11-15', duration: '5h 30m', status: 'Cancelled' },
  { id: 'TR-106', route: 'Galle - Colombo', vehicle: 'WP VAN 7832', driver: 'A. Silva', date: '2026-11-14', duration: '2h 50m', status: 'Completed' },
];

const weeklyData = [
  { day: 'Mon', trips: 12 },
  { day: 'Tue', trips: 18 },
  { day: 'Wed', trips: 15 },
  { day: 'Thu', trips: 22 },
  { day: 'Fri', trips: 19 },
  { day: 'Sat', trips: 25 },
  { day: 'Sun', trips: 16 },
];

const vehicleData = [
  { name: 'WP CAB 4821', usage: 85, color: 'bg-teal-500' },
  { name: 'WP CAR 1924', usage: 72, color: 'bg-blue-500' },
  { name: 'WP VAN 7832', usage: 64, color: 'bg-indigo-500' },
  { name: 'WP BUS 9012', usage: 48, color: 'bg-amber-500' },
];

const statusStyles = {
  Completed: 'bg-emerald-100 text-emerald-700',
  Delayed: 'bg-red-100 text-red-700',
  'In Progress': 'bg-blue-100 text-blue-700',
  Cancelled: 'bg-slate-100 text-slate-600',
};

function StatCard({ title, value, subtitle, icon, color }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-slate-500">{title}</p>
        <span className={`flex h-10 w-10 items-center justify-center rounded-lg ${color}`}>
          {icon}
        </span>
      </div>
      <p className="mt-3 text-3xl font-bold text-slate-800">{value}</p>
      <p className="mt-1 text-xs text-slate-500">{subtitle}</p>
    </div>
  );
}

export default function Reports() {
  const [period, setPeriod] = useState('7days');
  const [statusFilter, setStatusFilter] = useState('All');

  const filteredTrips = useMemo(() => {
    return tripData.filter((trip) =>
      statusFilter === 'All' || trip.status === statusFilter
    );
  }, [statusFilter]);

  const exportCSV = () => {
    const headers = ['Trip ID', 'Route', 'Vehicle', 'Driver', 'Date', 'Duration', 'Status'];
    const rows = filteredTrips.map((trip) => [
      trip.id, trip.route, trip.vehicle, trip.driver,
      trip.date, trip.duration, trip.status,
    ]);

    const csv = [headers, ...rows]
      .map((row) => row.map((value) => `"${String(value).replace(/"/g, '""')}"`).join(','))
      .join('\n');

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'smart-fleet-trip-report.csv';
    link.click();
    URL.revokeObjectURL(url);
  };

  const completed = tripData.filter((t) => t.status === 'Completed').length;
  const delayed = tripData.filter((t) => t.status === 'Delayed').length;
  const cancelled = tripData.filter((t) => t.status === 'Cancelled').length;
  const maxTrips = Math.max(...weeklyData.map((d) => d.trips));

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-slate-500">
            Admin / Reports
          </p>
          <h1 className="mt-2 text-3xl font-bold text-slate-800">
            Reports & Analytics
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Monitor fleet performance, trip activity and vehicle utilization.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <select
            value={period}
            onChange={(e) => setPeriod(e.target.value)}
            className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 outline-none focus:border-teal-500"
          >
            <option value="7days">Last 7 days</option>
            <option value="30days">Last 30 days</option>
            <option value="90days">Last 90 days</option>
          </select>

          <button
            type="button"
            onClick={exportCSV}
            className="rounded-lg bg-cyan-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-cyan-800"
          >
            ↓ Export CSV
          </button>
        </div>
      </div>

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard title="Total Trips" value="127" subtitle="+12% from previous period" icon="🚚" color="bg-cyan-50 text-cyan-700" />
        <StatCard title="Completed Trips" value="98" subtitle="77.2% completion rate" icon="✓" color="bg-emerald-50 text-emerald-700" />
        <StatCard title="Delayed Trips" value="12" subtitle="Requires attention" icon="◷" color="bg-amber-50 text-amber-700" />
        <StatCard title="Active Vehicles" value="18" subtitle="Out of 24 vehicles" icon="🚗" color="bg-blue-50 text-blue-700" />
      </section>

      <section className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-bold text-slate-800">Weekly Trip Performance</h2>
              <p className="mt-1 text-xs text-slate-500">Trips completed per day</p>
            </div>
            <span className="rounded-lg bg-teal-50 px-3 py-1 text-xs font-semibold text-teal-700">
              This week
            </span>
          </div>

          <div className="mt-6 flex h-52 items-end justify-around gap-3 border-b border-slate-100 pb-2">
            {weeklyData.map((item) => (
              <div key={item.day} className="flex h-full flex-1 flex-col items-center justify-end gap-2">
                <span className="text-xs font-semibold text-slate-600">{item.trips}</span>
                <div
                  className="w-full max-w-12 rounded-t-md bg-teal-500 transition-all hover:bg-teal-700"
                  style={{ height: `${(item.trips / maxTrips) * 75}%` }}
                  title={`${item.trips} trips`}
                />
                <span className="text-xs text-slate-500">{item.day}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="font-bold text-slate-800">Trip Status Distribution</h2>
          <p className="mt-1 text-xs text-slate-500">Current sample trip records</p>

          <div className="mt-6 space-y-5">
            {[
              { label: 'Completed', count: completed, color: 'bg-emerald-500' },
              { label: 'Delayed', count: delayed, color: 'bg-red-500' },
              { label: 'Cancelled', count: cancelled, color: 'bg-slate-400' },
              { label: 'In Progress', count: tripData.filter((t) => t.status === 'In Progress').length, color: 'bg-blue-500' },
            ].map((item) => (
              <div key={item.label}>
                <div className="mb-2 flex justify-between text-sm">
                  <span className="font-medium text-slate-600">{item.label}</span>
                  <span className="font-semibold text-slate-800">{item.count}</span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                  <div
                    className={`h-full rounded-full ${item.color}`}
                    style={{ width: `${(item.count / tripData.length) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="mb-5 flex items-center justify-between">
          <div>
            <h2 className="font-bold text-slate-800">Vehicle Utilization</h2>
            <p className="mt-1 text-xs text-slate-500">Sample vehicle usage percentage</p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          {vehicleData.map((vehicle) => (
            <div key={vehicle.name}>
              <div className="mb-2 flex justify-between text-sm">
                <span className="font-medium text-slate-700">{vehicle.name}</span>
                <span className="font-bold text-slate-800">{vehicle.usage}%</span>
              </div>
              <div className="h-3 overflow-hidden rounded-full bg-slate-100">
                <div
                  className={`h-full rounded-full ${vehicle.color}`}
                  style={{ width: `${vehicle.usage}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col justify-between gap-3 border-b border-slate-100 p-5 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-bold text-slate-800">Recent Trip Reports</h2>
            <p className="mt-1 text-xs text-slate-500">Review trip records and their current status</p>
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm outline-none"
          >
            <option value="All">All statuses</option>
            <option value="Completed">Completed</option>
            <option value="Delayed">Delayed</option>
            <option value="In Progress">In Progress</option>
            <option value="Cancelled">Cancelled</option>
          </select>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[750px] text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-5 py-3">Trip ID</th>
                <th className="px-5 py-3">Route</th>
                <th className="px-5 py-3">Vehicle / Driver</th>
                <th className="px-5 py-3">Date</th>
                <th className="px-5 py-3">Duration</th>
                <th className="px-5 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredTrips.map((trip) => (
                <tr key={trip.id} className="hover:bg-slate-50">
                  <td className="px-5 py-4 font-semibold text-slate-700">{trip.id}</td>
                  <td className="px-5 py-4 text-slate-600">{trip.route}</td>
                  <td className="px-5 py-4">
                    <p className="font-medium text-slate-700">{trip.vehicle}</p>
                    <p className="text-xs text-slate-500">{trip.driver}</p>
                  </td>
                  <td className="px-5 py-4 text-slate-600">{trip.date}</td>
                  <td className="px-5 py-4 text-slate-600">{trip.duration}</td>
                  <td className="px-5 py-4">
                    <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${statusStyles[trip.status]}`}>
                      {trip.status}
                    </span>
                  </td>
                </tr>
              ))}
              {filteredTrips.length === 0 && (
                <tr>
                  <td colSpan="6" className="px-5 py-8 text-center text-slate-500">
                    No trip records found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <div className="border-t border-slate-100 px-5 py-3 text-xs text-slate-500">
          Showing {filteredTrips.length} sample records
        </div>
      </section>
    </div>
  );
}
