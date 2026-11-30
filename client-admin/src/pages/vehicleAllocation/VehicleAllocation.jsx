
import { useCallback, useEffect, useMemo, useState } from 'react';
import api from '../../services/api';

const initialVehicles = [
  {
    id: 'WP CAB 4821',
    type: 'Van · 450 kg',
    store: 'Colombo Central',
    driver: 'S. Kumara',
    availability: 'Free all day',
    capacityKg: 450,
    state: 'Available',
    tone: 'available',
  },
  {
    id: 'WP CAB 1820',
    type: 'Van · 400 kg',
    store: 'Colombo Central',
    driver: 'H. Lakmal',
    availability: 'Free all day',
    capacityKg: 400,
    state: 'Available',
    tone: 'available',
  },
  {
    id: 'WP CBF 5602',
    type: 'Van · 350 kg',
    store: 'Galle Store',
    driver: 'P. Nimal',
    availability: 'Free all day',
    capacityKg: 350,
    state: 'Available',
    tone: 'available',
  },
  {
    id: 'WP KX 6829',
    type: 'Car · 180 kg',
    store: 'Kandy Branch',
    driver: 'Not assigned',
    availability: 'Schedule overlap',
    capacityKg: 180,
    state: 'Conflict',
    tone: 'conflict',
  },
];

const toneStyles = {
  green: {
    icon: 'bg-emerald-50 text-emerald-600',
    note: 'text-emerald-600',
  },
  amber: {
    icon: 'bg-amber-50 text-amber-600',
    note: 'text-amber-600',
  },
  blue: {
    icon: 'bg-blue-50 text-blue-600',
    note: 'text-blue-600',
  },
  red: {
    icon: 'bg-rose-50 text-rose-600',
    note: 'text-rose-600',
  },
};

const vehicleStateStyles = {
  selected: 'bg-emerald-50 text-emerald-700 border-emerald-100',
  available: 'bg-slate-100 text-slate-600 border-slate-200',
  conflict: 'bg-rose-50 text-rose-600 border-rose-100',
};

const inputStyle =
  'w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none transition focus:border-cyan-700 focus:ring-2 focus:ring-cyan-100';

const getBookingDisplayId = (booking) =>
  booking.bookingNumber ||
  `BK-${String(booking._id || '').slice(-4).toUpperCase()}`;

const formatBooking = (booking) => {
  const normalizedStatus = String(booking.status || '')
    .trim()
    .toLowerCase();

  return {
    ...booking,
    id: booking._id,
    displayId: getBookingDisplayId(booking),
    route: `${booking.pickupLocation || 'Unknown'} → ${booking.destination || 'Unknown'}`,
    time: booking.time || 'Not specified',
    store: booking.store || 'Not specified',
    cargoRequiredKg: Number(booking.cargoRequiredKg ?? 0),
    vehicle: booking.vehicle || 'Not Assigned',
    status:
      normalizedStatus === 'vehicle assigned'
        ? 'Vehicle Assigned'
        : 'Approved',
  };
};

export default function VehicleAllocation() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedRequestId, setSelectedRequestId] = useState('');

  const [selectedVehicle, setSelectedVehicle] = useState(initialVehicles[0]);
  const [vehicleList, setVehicleList] = useState(initialVehicles);

  const [search, setSearch] = useState('');
  const [vehicleSearch, setVehicleSearch] = useState('');
  const [storeFilter, setStoreFilter] = useState('All stores');
  const [typeFilter, setTypeFilter] = useState('Vehicle type');

  const [notice, setNotice] = useState(null);
  const [showDetails, setShowDetails] = useState(false);
  const [showAddVehicle, setShowAddVehicle] = useState(false);
  const [saving, setSaving] = useState(false);

  const [newVehicle, setNewVehicle] = useState({
    id: '',
    type: 'Van',
    store: 'Colombo Central',
    driver: '',
    capacityKg: '',
  });

  // Load approved and allocated bookings from backend
  const fetchBookings = useCallback(async (showLoader = false) => {
    try {
      if (showLoader) {
        setLoading(true);
      }

      const response = await api.get('/bookings');

      console.log('VEHICLE ALLOCATION API RESPONSE:', response.data);

      const payload = response.data;

      const data = Array.isArray(payload)
        ? payload
        : Array.isArray(payload?.data)
          ? payload.data
          : Array.isArray(payload?.data?.data)
            ? payload.data.data
            : [];

      console.log('ALL BOOKINGS:', data);

      const relevantBookings = data
        .filter((booking) => {
          const status = String(booking.status || '')
            .trim()
            .toLowerCase();

          return ['approved', 'vehicle assigned'].includes(status);
        })
        .map(formatBooking);

      console.log(
        'APPROVED / ALLOCATED BOOKINGS:',
        relevantBookings
      );

      setBookings(relevantBookings);

      setSelectedRequestId((currentId) => {
        const stillExists = relevantBookings.some(
          (booking) => booking.id === currentId
        );

        return stillExists
          ? currentId
          : relevantBookings[0]?.id || '';
      });
    } catch (error) {
      console.error('Failed to load bookings:', error);

      setNotice({
        type: 'error',
        text:
          error.response?.data?.message ||
          error.message ||
          'Unable to load bookings from the server.',
      });
    } finally {
      if (showLoader) {
        setLoading(false);
      }
    }
  }, []);

  // Initial load and automatic refresh every 5 seconds
  useEffect(() => {
    fetchBookings(true);

    const refreshInterval = setInterval(() => {
      fetchBookings(false);
    }, 5000);

    return () => clearInterval(refreshInterval);
  }, [fetchBookings]);

  const requests = bookings;

  const selectedRequest =
    requests.find(
      (request) => request.id === selectedRequestId
    ) || null;

  const currentAllocation =
    selectedRequest?.status === 'Vehicle Assigned';

  // Summary values
  const assignedVehicleIds = bookings
    .filter((booking) => booking.status === 'Vehicle Assigned')
    .map((booking) => booking.vehicle);

  const availableCount = vehicleList.filter(
    (vehicle) =>
      vehicle.tone !== 'conflict' &&
      !assignedVehicleIds.includes(vehicle.id)
  ).length;

  const onTripCount = bookings.filter(
    (booking) => booking.status === 'In Transit'
  ).length;

  const summaryCards = [
    {
      label: 'Available',
      value: String(availableCount).padStart(2, '0'),
      note: 'Ready to assign',
      tone: 'green',
      icon: '✓',
    },
    {
      label: 'On a trip',
      value: String(onTripCount).padStart(2, '0'),
      note: 'Currently travelling',
      tone: 'amber',
      icon: '↗',
    },
    {
      label: 'In maintenance',
      value: '02',
      note: 'Unavailable today',
      tone: 'blue',
      icon: '⚙',
    },
    {
      label: 'Unallocated',
      value: String(
        bookings.filter(
          (booking) => booking.status === 'Approved'
        ).length
      ).padStart(2, '0'),
      note: 'Bookings to resolve',
      tone: 'red',
      icon: '!',
    },
  ];

  // Search bookings
  const filteredRequests = requests.filter((request) =>
    `${request.displayId} ${request.route} ${request.store} ${request.requester || ''}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  // Filter vehicles
  const filteredVehicles = useMemo(
    () =>
      vehicleList.filter((vehicle) => {
        const matchesStore =
          storeFilter === 'All stores' ||
          vehicle.store === storeFilter;

        const matchesType =
          typeFilter === 'Vehicle type' ||
          vehicle.type.startsWith(typeFilter);

        const matchesSearch =
          `${vehicle.id} ${vehicle.type} ${vehicle.driver}`
            .toLowerCase()
            .includes(vehicleSearch.toLowerCase());

        return matchesStore && matchesType && matchesSearch;
      }),
    [storeFilter, typeFilter, vehicleSearch, vehicleList]
  );

  // Check whether a vehicle is already assigned
  const vehicleIsAllocated = (vehicleId) =>
    bookings.some(
      (booking) =>
        booking.status === 'Vehicle Assigned' &&
        booking.vehicle === vehicleId &&
        booking.id !== selectedRequest?.id
    );

  // Validate vehicle and cargo capacity
  const getValidationError = (request, vehicle) => {
    if (!request) {
      return 'Please select a booking request.';
    }

    if (!vehicle) {
      return 'Please select a vehicle before confirming.';
    }

    if (
      vehicle.tone === 'conflict' ||
      vehicleIsAllocated(vehicle.id)
    ) {
      return `${vehicle.id} is not available for this request.`;
    }

    if (vehicle.capacityKg < request.cargoRequiredKg) {
      return `${vehicle.id} supports ${vehicle.capacityKg} kg, but this booking needs ${request.cargoRequiredKg} kg.`;
    }

    return '';
  };

  // Select booking request
  const selectRequest = (request) => {
    setSelectedRequestId(request.id);

    const assignedVehicle = vehicleList.find(
      (vehicle) => vehicle.id === request.vehicle
    );

    const firstAvailableVehicle =
      vehicleList.find(
        (vehicle) =>
          vehicle.tone === 'available' &&
          !bookings.some(
            (booking) =>
              booking.status === 'Vehicle Assigned' &&
              booking.vehicle === vehicle.id &&
              booking.id !== request.id
          )
      ) || vehicleList[0];

    setSelectedVehicle(
      assignedVehicle || firstAvailableVehicle
    );

    setNotice(null);
    setShowDetails(false);
  };

  // Select vehicle
  const selectVehicle = (vehicle) => {
    const validationError = getValidationError(
      selectedRequest,
      vehicle
    );

    if (validationError) {
      setNotice({
        type: 'error',
        text: validationError,
      });
      return;
    }

    setSelectedVehicle(vehicle);
    setNotice(null);
    setShowDetails(false);
  };

  // Save assignment to MongoDB
  const confirmAllocation = async () => {
    const validationError = getValidationError(
      selectedRequest,
      selectedVehicle
    );

    if (validationError) {
      setNotice({
        type: 'error',
        text: validationError,
      });
      return;
    }

    try {
      setSaving(true);

      const response = await api.put(
        `/bookings/${selectedRequest.id}`,
        {
          vehicle: selectedVehicle.id,
          status: 'Vehicle Assigned',
        }
      );

      console.log('ASSIGNMENT RESPONSE:', response.data);

      await fetchBookings();

      setNotice({
        type: 'success',
        text: `Vehicle ${selectedVehicle.id} successfully assigned to ${selectedRequest.displayId}.`,
      });

      setShowDetails(true);
    } catch (error) {
      console.error('Assignment failed:', error);

      setNotice({
        type: 'error',
        text:
          error.response?.data?.message ||
          'Failed to save vehicle assignment.',
      });
    } finally {
      setSaving(false);
    }
  };

  // Cancel assignment in MongoDB
  const cancelAllocation = async () => {
    if (!selectedRequest || !currentAllocation) {
      return;
    }

    try {
      setSaving(true);

      const response = await api.put(
        `/bookings/${selectedRequest.id}`,
        {
          vehicle: 'Not Assigned',
          status: 'Approved',
        }
      );

      console.log('CANCEL ALLOCATION RESPONSE:', response.data);

      await fetchBookings();

      setSelectedVehicle(
        vehicleList.find(
          (vehicle) =>
            vehicle.tone === 'available' &&
            !assignedVehicleIds.includes(vehicle.id)
        ) || vehicleList[0]
      );

      setNotice({
        type: 'success',
        text: `Vehicle allocation for ${selectedRequest.displayId} was cancelled successfully.`,
      });

      setShowDetails(false);
    } catch (error) {
      console.error('Cancel allocation failed:', error);

      setNotice({
        type: 'error',
        text:
          error.response?.data?.message ||
          'Failed to cancel vehicle allocation.',
      });
    } finally {
      setSaving(false);
    }
  };

  // Add vehicle locally
  const addVehicle = (event) => {
    event.preventDefault();

    const id = newVehicle.id.trim();
    const capacityKg = Number(newVehicle.capacityKg);

    if (
      !id ||
      !newVehicle.driver.trim() ||
      !Number.isFinite(capacityKg) ||
      capacityKg <= 0
    ) {
      setNotice({
        type: 'error',
        text:
          'Vehicle ID, driver, and positive cargo capacity are required.',
      });
      return;
    }

    if (
      vehicleList.some(
        (vehicle) =>
          vehicle.id.toLowerCase() === id.toLowerCase()
      )
    ) {
      setNotice({
        type: 'error',
        text: `Vehicle ${id} already exists.`,
      });
      return;
    }

    const vehicle = {
      id,
      type: `${newVehicle.type} · ${capacityKg} kg`,
      store: newVehicle.store,
      driver: newVehicle.driver.trim(),
      availability: 'Free all day',
      capacityKg,
      state: 'Available',
      tone: 'available',
    };

    setVehicleList((current) => [...current, vehicle]);
    setSelectedVehicle(vehicle);

    setNewVehicle({
      id: '',
      type: 'Van',
      store: 'Colombo Central',
      driver: '',
      capacityKg: '',
    });

    setShowAddVehicle(false);

    setNotice({
      type: 'success',
      text: `Vehicle ${id} was added to the current allocation screen. It is not saved to the database.`,
    });
  };

  return (
    <div className="space-y-6 pb-6">
      {/* Page Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Operations / Vehicle Allocation
          </p>

          <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Vehicle Allocation
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Assign suitable vehicles and drivers to booking requests.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setShowAddVehicle((visible) => !visible);
            setNotice(null);
          }}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-cyan-950 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-cyan-800"
        >
          <span className="text-lg leading-none">
            {showAddVehicle ? '−' : '+'}
          </span>

          {showAddVehicle ? 'Close Form' : 'Add Vehicle'}
        </button>
      </div>

      {/* Add Vehicle Form */}
      {showAddVehicle && (
        <form
          onSubmit={addVehicle}
          className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
        >
          <div className="mb-5">
            <h2 className="text-base font-bold text-slate-800">
              Add New Vehicle
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Enter the vehicle information below.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <label className="text-sm font-medium text-slate-700">
              Vehicle ID

              <input
                required
                value={newVehicle.id}
                onChange={(event) =>
                  setNewVehicle({
                    ...newVehicle,
                    id: event.target.value,
                  })
                }
                placeholder="WP CAB 9001"
                className={`mt-1.5 ${inputStyle}`}
              />
            </label>

            <label className="text-sm font-medium text-slate-700">
              Vehicle Type

              <select
                value={newVehicle.type}
                onChange={(event) =>
                  setNewVehicle({
                    ...newVehicle,
                    type: event.target.value,
                  })
                }
                className={`mt-1.5 ${inputStyle}`}
              >
                <option>Van</option>
                <option>Truck</option>
                <option>Car</option>
                <option>Pickup</option>
              </select>
            </label>

            <label className="text-sm font-medium text-slate-700">
              Store

              <select
                value={newVehicle.store}
                onChange={(event) =>
                  setNewVehicle({
                    ...newVehicle,
                    store: event.target.value,
                  })
                }
                className={`mt-1.5 ${inputStyle}`}
              >
                <option>Colombo Central</option>
                <option>Kandy Branch</option>
                <option>Galle Store</option>
              </select>
            </label>

            <label className="text-sm font-medium text-slate-700">
              Driver

              <input
                required
                value={newVehicle.driver}
                onChange={(event) =>
                  setNewVehicle({
                    ...newVehicle,
                    driver: event.target.value,
                  })
                }
                placeholder="Driver name"
                className={`mt-1.5 ${inputStyle}`}
              />
            </label>

            <label className="text-sm font-medium text-slate-700">
              Cargo Capacity (kg)

              <input
                required
                type="number"
                min="1"
                step="0.1"
                value={newVehicle.capacityKg}
                onChange={(event) =>
                  setNewVehicle({
                    ...newVehicle,
                    capacityKg: event.target.value,
                  })
                }
                placeholder="450"
                className={`mt-1.5 ${inputStyle}`}
              />
            </label>
          </div>

          <div className="mt-5 flex justify-end">
            <button
              type="submit"
              className="rounded-lg bg-cyan-950 px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-cyan-800"
            >
              Add Vehicle
            </button>
          </div>
        </form>
      )}

      {/* Summary Cards */}
      <section
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
        aria-label="Vehicle allocation summary"
      >
        {summaryCards.map(
          ({ label, value, note, tone, icon }) => (
            <article
              key={label}
              className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition hover:shadow-md"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-slate-500">
                  {label}
                </p>

                <span
                  className={`flex h-9 w-9 items-center justify-center rounded-lg text-base font-bold ${toneStyles[tone].icon}`}
                >
                  {icon}
                </span>
              </div>

              <div className="mt-3 flex items-end justify-between gap-2">
                <p className="text-3xl font-bold text-slate-800">
                  {value}
                </p>

                <p
                  className={`text-xs font-medium ${toneStyles[tone].note}`}
                >
                  {note}
                </p>
              </div>
            </article>
          )
        )}
      </section>

      {/* Main Allocation Area */}
      <section className="grid items-start gap-5 xl:grid-cols-[280px_minmax(0,1fr)]">
        {/* Booking Requests */}
        <aside className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="border-b border-slate-100 pb-4">
            <h2 className="text-base font-bold text-slate-800">
              Booking Requests
            </h2>

            <p className="mt-1 text-xs text-slate-500">
              Select a booking to allocate a vehicle.
            </p>
          </div>

          <label className="relative mt-4 block">
            <span className="sr-only">
              Search booking requests
            </span>

            <span className="pointer-events-none absolute left-3 top-2.5 text-sm text-slate-400">
              ⌕
            </span>

            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search booking..."
              className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2.5 pl-9 pr-3 text-sm outline-none transition focus:border-cyan-700 focus:bg-white"
            />
          </label>

          <div className="mt-4 space-y-3">
            {loading ? (
              <p className="py-6 text-center text-sm text-slate-500">
                Loading bookings...
              </p>
            ) : (
              filteredRequests.map((request) => {
                const isSelected =
                  selectedRequest?.id === request.id;

                const isAllocated =
                  request.status === 'Vehicle Assigned';

                return (
                  <button
                    type="button"
                    key={request.id}
                    onClick={() => selectRequest(request)}
                    className={`w-full rounded-xl border p-3 text-left transition ${
                      isSelected
                        ? 'border-cyan-700 bg-cyan-50/70 ring-1 ring-cyan-700'
                        : 'border-slate-200 hover:border-cyan-300 hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-bold text-slate-800">
                        {request.displayId}
                      </span>

                      <span
                        className={`rounded-full px-2 py-1 text-[10px] font-semibold ${
                          isAllocated
                            ? 'bg-emerald-100 text-emerald-700'
                            : 'bg-amber-100 text-amber-700'
                        }`}
                      >
                        {isAllocated ? 'Allocated' : 'Approved'}
                      </span>
                    </div>

                    <p className="mt-2 text-sm font-semibold text-slate-700">
                      {request.route}
                    </p>

                    <p className="mt-2 text-xs text-slate-500">
                      {request.time} · {request.cargoRequiredKg} kg cargo
                    </p>

                    <p className="mt-2 text-xs text-slate-400">
                      Pickup: {request.store}
                    </p>

                    {isAllocated && (
                      <p className="mt-2 text-xs font-semibold text-emerald-700">
                        Vehicle: {request.vehicle}
                      </p>
                    )}
                  </button>
                );
              })
            )}

            {!loading && filteredRequests.length === 0 && (
              <p className="rounded-lg bg-slate-50 px-3 py-6 text-center text-sm text-slate-500">
                No approved booking requests found.
              </p>
            )}
          </div>

          {/* Request Requirements */}
          {selectedRequest && (
            <div className="mt-4 rounded-xl border border-cyan-100 bg-cyan-50 p-3">
              <p className="text-xs font-bold text-cyan-950">
                Selected Request: {selectedRequest.displayId}
              </p>

              <div className="mt-3 space-y-2 text-xs text-slate-600">
                <div className="flex justify-between gap-2">
                  <span>Cargo Required</span>
                  <strong>
                    {selectedRequest.cargoRequiredKg} kg
                  </strong>
                </div>

                <div className="flex justify-between gap-2">
                  <span>Current Vehicle</span>
                  <strong>{selectedRequest.vehicle}</strong>
                </div>
              </div>

              <p className="mt-3 border-t border-cyan-100 pt-2 text-[11px] font-medium text-cyan-800">
                Vehicle cargo capacity is validated before assignment.
              </p>
            </div>
          )}
        </aside>

        {/* Vehicle Selection */}
        <section className="min-w-0 rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
          <div className="flex flex-col justify-between gap-4 border-b border-slate-100 pb-4 lg:flex-row lg:items-center">
            <div>
              <h2 className="text-base font-bold text-slate-800">
                Available Vehicles
              </h2>

              <p className="mt-1 text-xs text-slate-500">
                Choose a suitable vehicle for the selected booking.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
              <input
                value={vehicleSearch}
                onChange={(event) =>
                  setVehicleSearch(event.target.value)
                }
                placeholder="Search vehicles..."
                aria-label="Search vehicles"
                className="min-w-0 rounded-lg border border-slate-200 px-3 py-2 text-xs outline-none focus:border-cyan-700"
              />

              <select
                value={storeFilter}
                onChange={(event) =>
                  setStoreFilter(event.target.value)
                }
                aria-label="Filter by store"
                className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-600 outline-none focus:border-cyan-700"
              >
                <option>All stores</option>
                <option>Colombo Central</option>
                <option>Galle Store</option>
                <option>Kandy Branch</option>
              </select>

              <select
                value={typeFilter}
                onChange={(event) =>
                  setTypeFilter(event.target.value)
                }
                aria-label="Filter by vehicle type"
                className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-600 outline-none focus:border-cyan-700"
              >
                <option>Vehicle type</option>
                <option>Van</option>
                <option>Truck</option>
                <option>Car</option>
                <option>Pickup</option>
              </select>
            </div>
          </div>

          {/* Vehicle List */}
          <div className="mt-4 space-y-3">
            {filteredVehicles.map((vehicle) => {
              const isAllocated = vehicleIsAllocated(vehicle.id);

              const validationError = getValidationError(
                selectedRequest,
                vehicle
              );

              const isSelected =
                selectedVehicle?.id === vehicle.id;

              const statusKey =
                vehicle.tone === 'conflict' || isAllocated
                  ? 'conflict'
                  : isSelected
                    ? 'selected'
                    : 'available';

              return (
                <button
                  type="button"
                  key={vehicle.id}
                  onClick={() => selectVehicle(vehicle)}
                  aria-disabled={Boolean(validationError)}
                  className={`grid w-full gap-3 rounded-xl border p-3 text-left transition sm:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)_minmax(0,1fr)_auto] ${
                    isSelected
                      ? 'border-cyan-700 bg-cyan-50/60 ring-1 ring-cyan-700'
                      : 'border-slate-200 hover:border-cyan-300 hover:bg-slate-50'
                  } ${validationError ? 'opacity-80' : ''}`}
                >
                  <span className="flex min-w-0 items-center gap-3">
                    <span
                      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-lg ${
                        isSelected
                          ? 'bg-cyan-950 text-white'
                          : 'bg-slate-100 text-slate-500'
                      }`}
                    >
                      {vehicle.type.startsWith('Truck')
                        ? '▰'
                        : vehicle.type.startsWith('Car')
                          ? '▱'
                          : '▣'}
                    </span>

                    <span className="min-w-0">
                      <strong className="block text-sm font-bold text-slate-800">
                        {vehicle.id}
                      </strong>

                      <small className="mt-1 block text-xs text-slate-500">
                        {vehicle.type}
                      </small>

                      <small
                        className={`mt-1 block text-xs ${
                          vehicle.tone === 'conflict'
                            ? 'text-rose-600'
                            : 'text-slate-500'
                        }`}
                      >
                        {vehicle.availability}
                      </small>
                    </span>
                  </span>

                  <span>
                    <small className="block text-[10px] font-semibold uppercase tracking-wide text-slate-400">
                      Store
                    </small>

                    <strong className="mt-1 block text-xs font-semibold text-slate-700">
                      {vehicle.store}
                    </strong>
                  </span>

                  <span>
                    <small className="block text-[10px] font-semibold uppercase tracking-wide text-slate-400">
                      Driver
                    </small>

                    <strong className="mt-1 block text-xs font-semibold text-slate-700">
                      {vehicle.driver}
                    </strong>
                  </span>

                  <span className="flex items-center lg:justify-end">
                    <span
                      className={`inline-flex items-center gap-1 rounded-full border px-3 py-1.5 text-[10px] font-semibold ${vehicleStateStyles[statusKey]}`}
                    >
                      <span>
                        {isSelected ? '✓' : isAllocated ? '!' : '●'}
                      </span>

                      {isSelected
                        ? 'Selected'
                        : isAllocated
                          ? 'Allocated'
                          : vehicle.state}
                    </span>
                  </span>
                </button>
              );
            })}

            {filteredVehicles.length === 0 && (
              <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 px-4 py-10 text-center">
                <p className="text-sm font-semibold text-slate-600">
                  No vehicles found
                </p>

                <p className="mt-1 text-xs text-slate-400">
                  Try changing your search or filter options.
                </p>
              </div>
            )}
          </div>

          {/* Notification */}
          {notice && (
            <div
              role="status"
              className={`mt-4 flex items-start gap-2 rounded-lg border px-4 py-3 text-xs font-medium ${
                notice.type === 'error'
                  ? 'border-rose-200 bg-rose-50 text-rose-700'
                  : 'border-emerald-200 bg-emerald-50 text-emerald-700'
              }`}
            >
              <span className="font-bold">
                {notice.type === 'error' ? '!' : '✓'}
              </span>

              <span>{notice.text}</span>
            </div>
          )}

          {/* Assignment Preview */}
          <div className="mt-6 rounded-xl bg-cyan-950 p-4 text-white sm:p-5">
            <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
              <div className="min-w-0">
                <p className="text-[10px] font-semibold uppercase tracking-wider text-cyan-300">
                  Assignment Preview
                </p>

                <p className="mt-2 break-words text-sm font-bold sm:text-base">
                  {selectedRequest
                    ? `${selectedRequest.displayId} → ${selectedVehicle?.id || 'Select vehicle'}`
                    : 'No booking selected'}
                </p>

                <p className="mt-1 text-xs text-slate-300">
                  Driver: {selectedVehicle?.driver || 'Not selected'}
                </p>

                {selectedRequest && (
                  <p className="mt-1 text-xs text-slate-300">
                    Cargo required: {selectedRequest.cargoRequiredKg} kg
                  </p>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-3">
                {currentAllocation && (
                  <button
                    type="button"
                    onClick={() =>
                      setShowDetails((visible) => !visible)
                    }
                    className="rounded-lg border border-cyan-700 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-cyan-900"
                  >
                    {showDetails ? 'Hide Details' : 'View Details'}
                  </button>
                )}

                <button
                  type="button"
                  disabled={!selectedRequest || saving}
                  onClick={
                    currentAllocation
                      ? cancelAllocation
                      : confirmAllocation
                  }
                  className={`rounded-lg px-4 py-2.5 text-xs font-bold transition disabled:cursor-not-allowed disabled:opacity-50 ${
                    currentAllocation
                      ? 'bg-rose-500 text-white hover:bg-rose-600'
                      : 'bg-white text-cyan-950 hover:bg-cyan-50'
                  }`}
                >
                  {saving
                    ? 'Saving...'
                    : currentAllocation
                      ? 'Cancel Allocation'
                      : 'Confirm Assignment'}
                </button>
              </div>
            </div>
          </div>

          {/* Allocation Details */}
          {showDetails &&
            currentAllocation &&
            selectedRequest && (
              <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-4">
                <h3 className="text-sm font-bold text-slate-800">
                  Allocation Details
                </h3>

                <div className="mt-3 grid gap-3 text-xs sm:grid-cols-2">
                  <p className="text-slate-500">
                    Booking:
                    <strong className="ml-2 text-slate-800">
                      {selectedRequest.displayId}
                    </strong>
                  </p>

                  <p className="text-slate-500">
                    Vehicle:
                    <strong className="ml-2 text-slate-800">
                      {selectedRequest.vehicle}
                    </strong>
                  </p>

                  <p className="text-slate-500">
                    Cargo:
                    <strong className="ml-2 text-slate-800">
                      {selectedRequest.cargoRequiredKg} kg
                    </strong>
                  </p>

                  <p className="text-slate-500">
                    Status:
                    <strong className="ml-2 text-emerald-700">
                      {selectedRequest.status}
                    </strong>
                  </p>
                </div>

                <p className="mt-3 border-t border-slate-200 pt-3 text-xs text-emerald-700">
                  This allocation is saved in the backend database.
                </p>
              </div>
            )}
        </section>
      </section>
    </div>
  );
}
