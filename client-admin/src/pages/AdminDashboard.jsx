
import { useEffect, useState } from 'react';
import api from '../services/api';

import Footer from '../components/Footer';
import KPICard from '../components/KPICard';
import Navbar from '../components/navbar';
import Sidebar from '../components/sidebar';

import BookingStatus from './booking/BookingStatus';
import BookingHistory from './booking/BookingHistory';
import TripPlanning from './tripPlanning/TripPlanning';
import VehicleAllocation from './vehicleAllocation/VehicleAllocation';
import LiveTracking from './live-tracking/LiveTracking';
import Reports from './reports/Reports';

import UserManagement from './userManagement/UserManagement';
import StoreManagement from './storeManagement/StoreManagement';
import VehicleManagement from './vehicleManagement/VehicleManagement';
import ItemManagement from './itemManagement/ItemManagement';

const kpiPresentation = {
  totalVehicles: { tone: 'teal', icon: '🚗' },
  todaysTrips: { tone: 'blue', icon: '🕒' },
  pendingBookings: { tone: 'amber', icon: '📋' },
  delayedTrips: { tone: 'red', icon: '!' },
  completedTrips: { tone: 'teal', icon: '✓' },
};

const bookings = [
  ['BK-1048', 'Colombo - Kandy', 'Colombo Central', 'Today, 08:30', 'Confirmed', 'green'],
  ['BK-1049', 'Kandy - Galle', 'Kandy Branch', 'Today, 10:00', 'Pending', 'amber'],
  ['BK-1050', 'Galle - Colombo', 'Galle Store', 'Today, 11:15', 'Vehicle missing', 'red'],
];

const statusStyles = {
  green: 'bg-emerald-100 text-emerald-700',
  amber: 'bg-amber-100 text-amber-700',
  red: 'bg-red-100 text-red-700',
};

export default function AdminDashboard() {
  const [activeItem, setActiveItem] = useState('Overview');
  const [bookingTab, setBookingTab] = useState('status');
  const [dashboardKpis, setDashboardKpis] = useState(null);
  const [dashboardError, setDashboardError] = useState('');
  const [dashboardLoading, setDashboardLoading] = useState(true);

  useEffect(() => {
    let active = true;

    api.get('/dashboard/summary')
      .then(({ data: response }) => {
        if (
          !response?.success ||
          !Array.isArray(response.data?.kpis) ||
          response.data.kpis.some(
            (kpi) => typeof kpi.value !== 'number' || !Number.isFinite(kpi.value)
          )
        ) {
          throw new Error('The dashboard API returned an invalid summary.');
        }

        if (active) setDashboardKpis(response.data.kpis);
      })
      .catch((error) => {
        if (active) {
          setDashboardError(
            error.response?.data?.message || error.message || 'Unable to load dashboard metrics.'
          );
        }
      })
      .finally(() => {
        if (active) setDashboardLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const renderPage = () => {

    // Bookings page
    if (activeItem === 'Bookings') {
      return (
        <div className="w-full min-w-0">
          <div className="mb-6 border-b border-slate-200">
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setBookingTab('status')}
                className={`border-b-2 px-5 py-3 text-sm font-semibold transition ${
                  bookingTab === 'status'
                    ? 'border-teal-700 text-teal-800'
                    : 'border-transparent text-slate-500 hover:text-slate-800'
                }`}
              >
                Booking Status
              </button>

              <button
                type="button"
                onClick={() => setBookingTab('history')}
                className={`border-b-2 px-5 py-3 text-sm font-semibold transition ${
                  bookingTab === 'history'
                    ? 'border-teal-700 text-teal-800'
                    : 'border-transparent text-slate-500 hover:text-slate-800'
                }`}
              >
                Booking History
              </button>
            </div>
          </div>

          {bookingTab === 'status' ? (
            <BookingStatus />
          ) : (
            <BookingHistory />
          )}
        </div>
      );
    }

    // Live Tracking page
    if (activeItem === 'Live tracking') {
      return <LiveTracking />;
    }

    // Reports page
    if (activeItem === 'Reports') {
      return <Reports />;
    }

    // Vehicle Allocation page
    if (activeItem === 'Vehicle allocation') {
      return <VehicleAllocation />;
    }

    // Trip Planning page
    if (
      activeItem === 'Trip planning' ||
      activeItem === 'Trip management'
    ) {
      return <TripPlanning />;
    }

    // User Management page
    if (activeItem === 'User management') {
      return <UserManagement />;
    }

    // Store Management page
    if (activeItem === 'Store management') {
      return <StoreManagement />;
    }

    // Vehicle Management page
    if (activeItem === 'Vehicle management') {
      return <VehicleManagement />;
    }

    // Item Management page
    if (activeItem === 'Item management') {
      return <ItemManagement />;
    }

    // Default Overview page
    return (
      <Overview
        kpis={dashboardKpis}
        loading={dashboardLoading}
        error={dashboardError}
      />
    );
  };

  return (
    <div className="flex min-h-screen min-w-[1024px] bg-slate-100">
      <Sidebar
        activeItem={activeItem}
        onNavigate={setActiveItem}
      />

      <div className="flex min-h-screen min-w-0 flex-1 flex-col">
        <Navbar />

        <main className="min-w-0 flex-1 px-6 py-6">
          <div className="mx-auto max-w-7xl">
            {renderPage()}
          </div>
        </main>

        <Footer />
      </div>
    </div>
  );
}

function Overview({ kpis, loading, error }) {
  return (
    <>
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">
        Admin / Overview
      </p>

      <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-800">
        Admin Dashboard
      </h1>

      <p className="mt-1 text-sm text-slate-500">
        Monitor fleet activity, bookings and alerts across your service.
      </p>

      <section
        className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-5"
        aria-label="Key metrics"
      >
        {loading && (
          <p className="col-span-full text-sm text-slate-500" role="status">
            Loading dashboard metrics…
          </p>
        )}
        {error && (
          <p className="col-span-full text-sm text-red-700" role="alert">
            {error}
          </p>
        )}
        {kpis?.map((kpi) => (
          <KPICard
            key={kpi.id}
            label={kpi.label}
            value={kpi.value}
            note={kpi.description}
            {...kpiPresentation[kpi.id]}
          />
        ))}
      </section>

      <section className="mt-6 grid grid-cols-[minmax(0,2fr)_minmax(280px,1fr)] gap-6">
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-100 px-5 py-4">
            <h2 className="font-bold text-slate-800">
              Recent bookings
            </h2>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead className="border-b border-slate-100 text-[10px] uppercase tracking-[0.12em] text-slate-500">
                <tr>
                  <th className="px-5 py-3 font-semibold">Booking / Route</th>
                  <th className="px-5 py-3 font-semibold">Store</th>
                  <th className="px-5 py-3 font-semibold">Pickup</th>
                  <th className="px-5 py-3 font-semibold">Status</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {bookings.map(([id, route, store, pickup, status, tone]) => (
                  <tr key={id} className="hover:bg-slate-50">
                    <td className="px-5 py-4">
                      <p className="font-semibold text-slate-700">{id}</p>
                      <p className="text-xs text-slate-500">{route}</p>
                    </td>

                    <td className="px-5 py-4 text-slate-600">{store}</td>
                    <td className="px-5 py-4 text-slate-600">{pickup}</td>

                    <td className="px-5 py-4">
                      <span
                        className={`rounded-full px-2.5 py-1 text-xs font-semibold ${statusStyles[tone]}`}
                      >
                        {status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="font-bold text-slate-800">Alerts</h2>

          <ul className="mt-4 space-y-4 text-sm">
            <li>
              <span className="mr-2 rounded-full bg-red-100 px-2 py-1 text-xs font-semibold text-red-700">
                Delay
              </span>
              <span className="text-slate-600">
                Trip TR-015 is 25 min late
              </span>
            </li>

            <li>
              <span className="mr-2 rounded-full bg-amber-100 px-2 py-1 text-xs font-semibold text-amber-700">
                Booking
              </span>
              <span className="text-slate-600">
                3 bookings have no vehicle
              </span>
            </li>

            <li>
              <span className="mr-2 rounded-full bg-blue-100 px-2 py-1 text-xs font-semibold text-blue-700">
                Info
              </span>
              <span className="text-slate-600">
                Vehicle service due this week
              </span>
            </li>
          </ul>
        </div>
      </section>
    </>
  );
}
