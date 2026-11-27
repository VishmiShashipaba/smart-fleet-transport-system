
import { useEffect, useMemo, useState } from 'react';
import {
  getAllTrips,
  createTrip,
  updateTrip,
  deleteTrip,
} from '../../services/tripService';

const requests = [
  { id: 'BK-1045', route: 'Colombo - Galle', time: '11:30 AM', origin: 'Colombo', destination: 'Galle' },
  { id: 'BK-1047', route: 'Galle - Colombo', time: '01:15 PM', origin: 'Galle', destination: 'Colombo' },
  { id: 'BK-1042', route: 'Colombo - Kandy', time: '03:00 PM', origin: 'Colombo', destination: 'Kandy' },
];

const vehicles = [
  { id: 'VH-024', label: 'VH-024 - Toyota Hiace', status: 'Available' },
  { id: 'VH-018', label: 'VH-018 - Isuzu Journey', status: 'Available' },
  { id: 'VH-011', label: 'VH-011 - Mitsubishi Rosa', status: 'Available' },
  { id: 'VH-015', label: 'VH-015 - Toyota Coaster', status: 'Unavailable' },
];

const topClasses = ['top-10', 'top-24', 'top-40'];

const emptyForm = {
  date: '2026-11-26',
  departureTime: '',
  arrivalTime: '',
  origin: '',
  destination: '',
  vehicleId: '',
  bookingId: '',
  status: 'Planned',
};

const statusStyles = {
  Planned: 'bg-cyan-100 text-cyan-800',
  'In progress': 'bg-emerald-100 text-emerald-800',
  Completed: 'bg-slate-200 text-slate-700',
  Cancelled: 'bg-rose-100 text-rose-700',
};

function timeToMinutes(value) {
  if (!value) return null;

  const [hours, minutes] = value.split(':').map(Number);

  return Number.isNaN(hours) || Number.isNaN(minutes)
    ? null
    : hours * 60 + minutes;
}

function overlaps(first, second) {
  return (
    timeToMinutes(first.departureTime) <
      timeToMinutes(second.arrivalTime) &&
    timeToMinutes(second.departureTime) <
      timeToMinutes(first.arrivalTime)
  );
}

function getTripColor(status) {
  switch (status) {
    case 'In progress':
      return 'bg-emerald-100 border-emerald-300';
    case 'Completed':
      return 'bg-slate-100 border-slate-300';
    case 'Cancelled':
      return 'bg-rose-100 border-rose-300';
    default:
      return 'bg-cyan-100 border-cyan-300';
  }
}

export default function TripPlanning() {
  const [store, setStore] = useState('All stores');
  const [view, setView] = useState('Day view');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All statuses');
  const [assignedRequest, setAssignedRequest] = useState(null);

  const [trips, setTrips] = useState([]);
  const [loading, setLoading] = useState(true);

  const [selectedTrip, setSelectedTrip] = useState(null);
  const [showScheduleForm, setShowScheduleForm] = useState(false);
  const [formMode, setFormMode] = useState('create');
  const [form, setForm] = useState(emptyForm);
  const [notice, setNotice] = useState(null);

  // Load trips from backend
  useEffect(() => {
    let isMounted = true;

    const loadTrips = async () => {
      try {
        setLoading(true);

        const response = await getAllTrips();

        if (isMounted) {
          const backendTrips = (response.data || []).map((trip) => ({
            ...trip,
            id: trip._id,
            route: trip.route || `${trip.origin} - ${trip.destination}`,
            color: getTripColor(trip.status),
          }));

          setTrips(backendTrips);
        }
      } catch (error) {
        if (isMounted) {
          setNotice({
            type: 'error',
            text:
              error.response?.data?.message ||
              'Failed to load trips from server.',
          });
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    loadTrips();

    return () => {
      isMounted = false;
    };
  }, []);

  const filteredTrips = useMemo(
    () =>
      trips.filter((trip) => {
        const matchesSearch = `${trip.id} ${trip.route} ${trip.vehicleId} ${trip.bookingId}`
          .toLowerCase()
          .includes(search.toLowerCase());

        const matchesStatus =
          statusFilter === 'All statuses' ||
          trip.status === statusFilter;

        const matchesStore =
          store === 'All stores' ||
          trip.origin === store.split(' ')[0] ||
          trip.destination === store.split(' ')[0];

        return matchesSearch && matchesStatus && matchesStore;
      }),
    [search, statusFilter, store, trips]
  );

  const openCreateForm = (request = null) => {
    setFormMode('create');
    setSelectedTrip(null);

    setForm({
      ...emptyForm,
      bookingId: request?.id || '',
      origin: request?.origin || '',
      destination: request?.destination || '',
    });

    setNotice(null);
    setShowScheduleForm(true);
  };

  const openEditForm = (trip) => {
    setFormMode('edit');
    setSelectedTrip(trip);
    setForm({ ...trip });
    setNotice(null);
    setShowScheduleForm(true);
  };

  const validateTrip = (candidate, existingTripId = null) => {
    if (
      !candidate.date ||
      !candidate.departureTime ||
      !candidate.arrivalTime ||
      !candidate.origin ||
      !candidate.destination ||
      !candidate.vehicleId
    ) {
      return 'Date, times, origin, destination, and vehicle are required.';
    }

    if (
      candidate.origin.trim().toLowerCase() ===
      candidate.destination.trim().toLowerCase()
    ) {
      return 'Origin and destination must be different.';
    }

    const departure = timeToMinutes(candidate.departureTime);
    const arrival = timeToMinutes(candidate.arrivalTime);

    if (
      departure === null ||
      arrival === null ||
      arrival <= departure
    ) {
      return 'Estimated arrival must be later than departure on the same day.';
    }

    const vehicle = vehicles.find(
      (item) => item.id === candidate.vehicleId
    );

    if (!vehicle || vehicle.status !== 'Available') {
      return 'The selected vehicle is unavailable.';
    }

    const vehicleConflict = trips.some(
      (trip) =>
        trip.id !== existingTripId &&
        trip.date === candidate.date &&
        trip.vehicleId === candidate.vehicleId &&
        trip.status !== 'Cancelled' &&
        overlaps(trip, candidate)
    );

    if (vehicleConflict) {
      return 'This vehicle already has an overlapping trip.';
    }

    const bookingConflict =
      candidate.bookingId &&
      trips.some(
        (trip) =>
          trip.id !== existingTripId &&
          trip.bookingId === candidate.bookingId &&
          trip.status !== 'Cancelled'
      );

    if (bookingConflict) {
      return 'This booking is already assigned to another trip.';
    }

    return '';
  };

  // Create and update trips through backend API
  const saveTrip = async (event) => {
    event.preventDefault();

    const route = `${form.origin.trim()} - ${form.destination.trim()}`;

    const candidate = {
      date: form.date,
      departureTime: form.departureTime,
      arrivalTime: form.arrivalTime,
      origin: form.origin.trim(),
      destination: form.destination.trim(),
      route,
      vehicleId: form.vehicleId,
      bookingId: form.bookingId,
      status: form.status,
    };

    const validationError = validateTrip(
      candidate,
      formMode === 'edit' ? selectedTrip?.id : null
    );

    if (validationError) {
      setNotice({ type: 'error', text: validationError });
      return;
    }

    try {
      setLoading(true);

      if (formMode === 'edit') {
        const response = await updateTrip(
          selectedTrip.id,
          candidate
        );

        const savedTrip = response.data;

        const updatedTrip = {
          ...savedTrip,
          id: savedTrip._id || selectedTrip.id,
          route:
            savedTrip.route ||
            `${savedTrip.origin} - ${savedTrip.destination}`,
          color: getTripColor(savedTrip.status),
        };

        setTrips((current) =>
          current.map((trip) =>
            trip.id === selectedTrip.id ? updatedTrip : trip
          )
        );

        setSelectedTrip(updatedTrip);

        setNotice({
          type: 'success',
          text: 'Trip updated successfully in the database.',
        });
      } else {
        const response = await createTrip(candidate);
        const savedTrip = response.data;

        const newTrip = {
          ...savedTrip,
          id: savedTrip._id,
          route:
            savedTrip.route ||
            `${savedTrip.origin} - ${savedTrip.destination}`,
          color: getTripColor(savedTrip.status),
        };

        setTrips((current) => [...current, newTrip]);
        setSelectedTrip(newTrip);

        setNotice({
          type: 'success',
          text: 'Trip created successfully in the database.',
        });
      }

      setShowScheduleForm(false);
      setForm(emptyForm);
    } catch (error) {
      setNotice({
        type: 'error',
        text:
          error.response?.data?.message ||
          error.message ||
          'Failed to save trip. Please try again.',
      });
    } finally {
      setLoading(false);
    }
  };

  // Delete trip from MongoDB through backend API
  const handleDeleteTrip = async () => {
    if (!selectedTrip) return;

    const confirmed = window.confirm(
      `Are you sure you want to delete trip ${selectedTrip.id}?`
    );

    if (!confirmed) return;

    try {
      setLoading(true);

      await deleteTrip(selectedTrip.id);

      setTrips((current) =>
        current.filter((trip) => trip.id !== selectedTrip.id)
      );

      setSelectedTrip(null);
      setShowScheduleForm(false);
      setForm(emptyForm);

      setNotice({
        type: 'success',
        text: 'Trip deleted successfully from the database.',
      });
    } catch (error) {
      setNotice({
        type: 'error',
        text:
          error.response?.data?.message ||
          error.message ||
          'Failed to delete trip. Please try again.',
      });
    } finally {
      setLoading(false);
    }
  };

  // Booking assignment is still local
  const assignRequest = (request) => {
    if (!selectedTrip) {
      openCreateForm(request);
      return;
    }

    const candidate = {
      ...selectedTrip,
      bookingId: request.id,
    };

    const validationError = validateTrip(
      candidate,
      selectedTrip.id
    );

    if (validationError) {
      setNotice({ type: 'error', text: validationError });
      return;
    }

    setTrips((current) =>
      current.map((trip) =>
        trip.id === selectedTrip.id ? candidate : trip
      )
    );

    setSelectedTrip(candidate);
    setAssignedRequest(request.id);

    setNotice({
      type: 'success',
      text: `${request.id} was assigned locally. Backend assignment integration is pending.`,
    });
  };

  // Status update is still local
  const updateStatus = (status) => {
    if (!selectedTrip) return;

    const updatedTrip = {
      ...selectedTrip,
      status,
      color: getTripColor(status),
    };

    setTrips((current) =>
      current.map((trip) =>
        trip.id === selectedTrip.id ? updatedTrip : trip
      )
    );

    setSelectedTrip(updatedTrip);

    setNotice({
      type: 'success',
      text: `Trip status changed to ${status} locally. Backend status integration is pending.`,
    });
  };

  return (
    <div>
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-500">
            Operations / Trip Planning
          </p>

          <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">
            Trip planning
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Build a conflict-free daily schedule across all three stores.
          </p>
        </div>

        <button
          type="button"
          onClick={() =>
            showScheduleForm
              ? setShowScheduleForm(false)
              : openCreateForm()
          }
          className="rounded-lg bg-cyan-950 px-5 py-3 text-sm font-bold text-white shadow-md hover:bg-cyan-800"
        >
          {showScheduleForm ? 'Close form' : '+ Schedule trip'}
        </button>
      </div>

      {showScheduleForm && (
        <form
          onSubmit={saveTrip}
          className="mt-5 grid gap-3 rounded-lg border border-slate-200 bg-white p-4 shadow-sm sm:grid-cols-2 lg:grid-cols-4"
        >
          <label className="text-xs font-semibold text-slate-600">
            Date
            <input
              required
              type="date"
              value={form.date}
              onChange={(event) =>
                setForm({ ...form, date: event.target.value })
              }
              className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm font-normal"
            />
          </label>

          <label className="text-xs font-semibold text-slate-600">
            Departure
            <input
              required
              type="time"
              value={form.departureTime}
              onChange={(event) =>
                setForm({
                  ...form,
                  departureTime: event.target.value,
                })
              }
              className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm font-normal"
            />
          </label>

          <label className="text-xs font-semibold text-slate-600">
            Estimated arrival
            <input
              required
              type="time"
              value={form.arrivalTime}
              onChange={(event) =>
                setForm({
                  ...form,
                  arrivalTime: event.target.value,
                })
              }
              className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm font-normal"
            />
          </label>

          <label className="text-xs font-semibold text-slate-600">
            Booking
            <select
              value={form.bookingId}
              onChange={(event) =>
                setForm({
                  ...form,
                  bookingId: event.target.value,
                })
              }
              className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm font-normal"
            >
              <option value="">No booking</option>
              {requests.map((request) => (
                <option key={request.id} value={request.id}>
                  {request.id} - {request.route}
                </option>
              ))}
            </select>
          </label>

          <label className="text-xs font-semibold text-slate-600">
            Origin
            <input
              required
              value={form.origin}
              onChange={(event) =>
                setForm({ ...form, origin: event.target.value })
              }
              placeholder="Colombo"
              className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm font-normal"
            />
          </label>

          <label className="text-xs font-semibold text-slate-600">
            Destination
            <input
              required
              value={form.destination}
              onChange={(event) =>
                setForm({
                  ...form,
                  destination: event.target.value,
                })
              }
              placeholder="Kandy"
              className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm font-normal"
            />
          </label>

          <label className="text-xs font-semibold text-slate-600">
            Vehicle
            <select
              required
              value={form.vehicleId}
              onChange={(event) =>
                setForm({
                  ...form,
                  vehicleId: event.target.value,
                })
              }
              className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm font-normal"
            >
              <option value="">Select vehicle</option>
              {vehicles.map((vehicle) => (
                <option
                  key={vehicle.id}
                  value={vehicle.id}
                  disabled={vehicle.status !== 'Available'}
                >
                  {vehicle.label}
                  {vehicle.status !== 'Available'
                    ? ' (unavailable)'
                    : ''}
                </option>
              ))}
            </select>
          </label>

          <label className="text-xs font-semibold text-slate-600">
            Status
            <select
              value={form.status}
              onChange={(event) =>
                setForm({ ...form, status: event.target.value })
              }
              className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm font-normal"
            >
              {Object.keys(statusStyles).map((status) => (
                <option key={status}>{status}</option>
              ))}
            </select>
          </label>

          <button
            type="submit"
            disabled={loading}
            className="rounded-md bg-cyan-950 px-3 py-2 text-sm font-bold text-white disabled:cursor-not-allowed disabled:opacity-60 sm:col-span-2 lg:col-span-4"
          >
            {loading
              ? 'Saving...'
              : formMode === 'edit'
                ? 'Update trip'
                : 'Add to schedule'}
          </button>
        </form>
      )}

      <section
        className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-200 bg-white px-5 py-3"
        aria-label="Schedule controls"
      >
        <div>
          <h2 className="text-base font-bold text-slate-900">
            Trip schedule
          </h2>

          <p className="mt-1 text-xs text-slate-500">
            {filteredTrips.length} visible trips - {trips.length} total trips
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search trips"
            aria-label="Search trips"
            className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs outline-none focus:border-cyan-600"
          />

          <select
            value={store}
            onChange={(event) => setStore(event.target.value)}
            aria-label="Filter by store"
            className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-sm"
          >
            <option>All stores</option>
            <option>Colombo Central</option>
            <option>Kandy Branch</option>
            <option>Galle Store</option>
          </select>

          <select
            value={statusFilter}
            onChange={(event) =>
              setStatusFilter(event.target.value)
            }
            aria-label="Filter by status"
            className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-sm"
          >
            <option>All statuses</option>
            {Object.keys(statusStyles).map((status) => (
              <option key={status}>{status}</option>
            ))}
          </select>

          <select
            value={view}
            onChange={(event) => setView(event.target.value)}
            aria-label="Schedule view"
            className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-sm"
          >
            <option>Day view</option>
            <option>Week view</option>
          </select>
        </div>
      </section>

      {loading && (
        <p className="mt-3 text-sm text-slate-500">
          Loading trips from server...
        </p>
      )}

      {notice && (
        <p
          role="status"
          className={`mt-3 rounded-md px-3 py-2 text-xs font-semibold ${
            notice.type === 'error'
              ? 'bg-rose-50 text-rose-600'
              : 'bg-amber-50 text-amber-700'
          }`}
        >
          {notice.text}
        </p>
      )}

      <section
        className="mt-5 grid grid-cols-[minmax(0,1fr)_220px] gap-4"
        aria-label="Daily trip schedule"
      >
        <div className="h-[340px] overflow-hidden rounded-lg border border-slate-200 bg-white">
          <div className="grid grid-cols-[75px_1fr] border-b border-slate-100 bg-slate-50 px-4 py-3 text-[10px] font-semibold uppercase tracking-wide text-slate-400">
            <span>Time</span>

            <div className="grid grid-cols-4">
              <span>Colombo Central</span>
              <span>Kandy Branch</span>
              <span>Galle Store</span>
              <span>Return trips</span>
            </div>
          </div>

          <div className="relative grid h-[292px] grid-cols-[75px_1fr] px-4">
            <div className="flex flex-col justify-between py-4 text-[10px] text-slate-400">
              {['08:00 AM', '10:00 AM', '12:00 PM', '02:00 PM', '04:00 PM'].map((time) => (
                <span key={time}>{time}</span>
              ))}
            </div>

            <div className="relative grid grid-cols-4 divide-x divide-slate-100">
              <div className="absolute inset-0 flex flex-col justify-between py-4">
                {[1, 2, 3, 4, 5].map((line) => (
                  <span
                    key={line}
                    className="border-t border-dashed border-slate-100"
                  />
                ))}
              </div>

              {filteredTrips.map((trip, index) => (
                <button
                  type="button"
                  key={trip.id}
                  onClick={() => setSelectedTrip(trip)}
                  className={`absolute left-2 right-2 ${
                    topClasses[index % topClasses.length]
                  } rounded-md border p-2 text-left text-[10px] shadow-sm ${trip.color}`}
                >
                  <p className="font-bold text-slate-700">
                    {trip.departureTime} - {trip.arrivalTime}
                  </p>

                  <p className="mt-1 text-slate-600">
                    {trip.route}
                  </p>

                  <p className="mt-1 font-semibold text-slate-500">
                    {trip.vehicleId}
                  </p>

                  <span
                    className={`mt-1 inline-block rounded-full px-1.5 py-0.5 text-[9px] ${
                      statusStyles[trip.status] ||
                      statusStyles.Planned
                    }`}
                  >
                    {trip.status}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>

        <aside className="rounded-lg border border-slate-200 bg-white p-4">
          <h2 className="text-sm font-bold text-slate-800">
            Schedule health
          </h2>

          <div className="mt-4 space-y-3 text-xs">
            <div className="rounded-md bg-emerald-50 p-3">
              <p className="font-bold text-emerald-800">
                {trips.length} trips planned
              </p>
              <p className="mt-1 text-emerald-700">
                Across 3 stores
              </p>
            </div>

            <div className="rounded-md bg-amber-50 p-3">
              <p className="font-bold text-amber-800">
                {trips.filter((trip) => trip.status === 'Cancelled').length} cancelled trips
              </p>
              <p className="mt-1 text-amber-700">
                Review before publishing
              </p>
            </div>

            <div className="rounded-md bg-slate-50 p-3">
              <p className="font-bold text-slate-700">
                Fleet coverage
              </p>

              <div className="mt-2 h-2 rounded-full bg-slate-200">
                <div
                  className="h-2 rounded-full bg-cyan-700"
                  style={{
                    width: `${Math.min(
                      100,
                      Math.round(
                        (trips.length / vehicles.length) * 100
                      )
                    )}%`,
                  }}
                />
              </div>

              <p className="mt-1 text-slate-500">
                {Math.min(
                  100,
                  Math.round(
                    (trips.length / vehicles.length) * 100
                  )
                )}% allocated
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() =>
              setNotice({
                type: 'success',
                text: 'Schedule is ready for review locally. Publish API integration is pending.',
              })
            }
            className="mt-4 w-full rounded-md bg-cyan-950 px-3 py-2 text-xs font-bold text-white hover:bg-cyan-800"
          >
            Publish schedule
          </button>
        </aside>
      </section>

      {selectedTrip && (
        <section className="mt-5 rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-[10px] uppercase tracking-wide text-slate-400">
                Selected trip
              </p>

              <h2 className="mt-1 text-base font-bold text-slate-800">
                {selectedTrip.id} - {selectedTrip.route}
              </h2>

              <p className="mt-1 text-xs text-slate-500">
                {selectedTrip.date} - {selectedTrip.departureTime} - {selectedTrip.arrivalTime} - {selectedTrip.vehicleId}
              </p>

              <p className="mt-1 text-xs text-slate-500">
                Booking: {selectedTrip.bookingId || 'No booking assigned'}
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              <select
                value={selectedTrip.status}
                onChange={(event) =>
                  updateStatus(event.target.value)
                }
                aria-label="Trip status"
                className="rounded-md border border-slate-300 bg-white px-2 py-1.5 text-xs"
              >
                <option>Planned</option>
                <option>In progress</option>
                <option>Completed</option>
                <option>Cancelled</option>
              </select>

              <button
                type="button"
                onClick={() => openEditForm(selectedTrip)}
                className="rounded-md bg-cyan-950 px-3 py-1.5 text-xs font-bold text-white"
              >
                Edit trip
              </button>

              <button
                type="button"
                onClick={handleDeleteTrip}
                disabled={loading}
                className="rounded-md bg-rose-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-rose-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? 'Deleting...' : 'Delete trip'}
              </button>
            </div>
          </div>
        </section>
      )}

      <section
        className="mt-5 rounded-lg bg-slate-100 p-4"
        aria-label="Unassigned requests"
      >
        <h2 className="text-base font-bold text-slate-900">
          Unassigned requests
        </h2>

        <p className="mt-1 text-xs text-slate-500">
          Select a trip first to assign a booking, or create a trip directly from a request.
        </p>

        <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-3">
          {requests.map((request) => (
            <article
              key={request.id}
              className="flex items-center justify-between gap-3 rounded-lg bg-white px-3 py-3 shadow-sm"
            >
              <div>
                <p className="text-xs font-bold text-slate-800">
                  {request.id}
                </p>
                <p className="mt-1 text-[11px] text-slate-500">
                  {request.time}
                </p>
              </div>

              <p className="text-xs text-slate-600">
                {request.route}
              </p>

              <button
                type="button"
                onClick={() => {
                  setAssignedRequest(request.id);
                  assignRequest(request);
                }}
                className="text-xs font-bold text-emerald-700 hover:text-emerald-900"
              >
                {assignedRequest === request.id
                  ? 'Assigned'
                  : 'Assign →'}
              </button>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
