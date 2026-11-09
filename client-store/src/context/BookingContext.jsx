import { createContext, useContext, useReducer, useCallback } from 'react';

// ─── Stores ───────────────────────────────────────────────────
export const STORES = [
  { id: 'colombo', name: 'Colombo Central Store', shortName: 'Colombo', hub: 'Main Logistics Hub' },
  { id: 'kandy', name: 'Kandy Branch Store', shortName: 'Kandy', hub: 'Central Region Hub' },
  { id: 'galle', name: 'Galle Store', shortName: 'Galle', hub: 'Southern Depot' },
];

// ─── Preset Items ─────────────────────────────────────────────
export const PRESET_ITEMS = [
  { name: 'Boxes of Fabric', unit: 'Boxes' },
  { name: 'Packaging Cartons', unit: 'Boxes' },
  { name: 'Finished Garments', unit: 'Pcs' },
  { name: 'Raw Cotton Bales', unit: 'Bales' },
  { name: 'Metal Fasteners', unit: 'Kg' },
];

// ─── Loading Bay Slots ────────────────────────────────────────
export const TIME_SLOTS = [
  { id: 'slot-1', time: '08:30 AM - 10:00 AM', bay: 'Bay 2 Available', status: 'Available' },
  { id: 'slot-2', time: '11:30 AM - 01:00 PM', bay: 'Bay 2 Available', status: 'Available' },
  { id: 'slot-3', time: '02:30 PM - 04:00 PM', bay: 'Bay 1 Available', status: 'Available' },
];

// ─── Initial 14 Bookings (Directly matching approved design PDF) ─
const INITIAL_BOOKINGS = [
  {
    id: 'BK-1048',
    bookingNumber: 'BK-1048',
    route: 'Colombo → Kandy',
    origin: 'Colombo Central Store',
    destination: 'Kandy Branch Store',
    destinationStore: 'Colombo Central',
    requestedBy: 'N. Perera',
    scheduledTime: 'Today, 08:30',
    date: '11/05/2026',
    timeOfDay: 'Morning (8 AM - 12 PM)',
    slot: '08:30 AM - 10:00 AM',
    vehicle: 'WP CAB 4821',
    status: 'Waiting for Approval',
    items: [
      { name: 'Boxes of Fabric', quantity: 50, unit: 'Boxes' },
      { name: 'Packaging Cartons', quantity: 70, unit: 'Boxes' },
    ],
    notes: 'Urgent transfer for morning production schedule',
  },
  {
    id: 'BK-1047',
    bookingNumber: 'BK-1047',
    route: 'Galle → Colombo',
    origin: 'Galle Store',
    destination: 'Colombo Central Store',
    destinationStore: 'Galle Store',
    requestedBy: 'M. Fernando',
    scheduledTime: 'Today, 09:15',
    date: '11/05/2026',
    timeOfDay: 'Morning (8 AM - 12 PM)',
    slot: '08:30 AM - 10:00 AM',
    vehicle: 'Not assigned',
    status: 'Waiting for Approval',
    items: [
      { name: 'Packaging Cartons', quantity: 45, unit: 'Boxes' },
    ],
    notes: 'Handle with care',
  },
  {
    id: 'BK-1046',
    bookingNumber: 'BK-1046',
    route: 'Kandy → Colombo',
    origin: 'Kandy Branch Store',
    destination: 'Colombo Central Store',
    destinationStore: 'Kandy Branch',
    requestedBy: 'A. Jayasinghe',
    scheduledTime: 'Today, 10:00',
    date: '11/05/2026',
    timeOfDay: 'Morning (8 AM - 12 PM)',
    slot: '08:30 AM - 10:00 AM',
    vehicle: 'WP CAA 1942',
    status: 'Confirmed',
    items: [
      { name: 'Boxes of Fabric', quantity: 80, unit: 'Boxes' },
      { name: 'Finished Garments', quantity: 120, unit: 'Pcs' },
    ],
    notes: 'Forklift required for unloading at Colombo Central',
    liveTrip: {
      vehicle: 'WP CAA 1942',
      origin: 'Kandy (Origin)',
      currentLocation: 'Near Warakapola',
      destination: 'Colombo Central',
      expectedArrival: '02:15 PM',
    },
  },
  {
    id: 'BK-1045',
    bookingNumber: 'BK-1045',
    route: 'Colombo → Galle',
    origin: 'Colombo Central Store',
    destination: 'Galle Store',
    destinationStore: 'Colombo Central',
    requestedBy: 'D. Wijesinghe',
    scheduledTime: 'Today, 11:30',
    date: '11/05/2026',
    timeOfDay: 'Morning (8 AM - 12 PM)',
    slot: '11:30 AM - 01:00 PM',
    vehicle: 'Not assigned',
    status: 'On the Way',
    items: [
      { name: 'Finished Garments', quantity: 150, unit: 'Pcs' },
    ],
    notes: 'Standard dispatch',
  },
  {
    id: 'BK-1044',
    bookingNumber: 'BK-1044',
    route: 'Galle → Kandy',
    origin: 'Galle Store',
    destination: 'Kandy Branch Store',
    destinationStore: 'Galle Store',
    requestedBy: 'K. De Silva',
    scheduledTime: 'Today, 13:00',
    date: '11/05/2026',
    timeOfDay: 'Afternoon (12 PM - 4 PM)',
    slot: '11:30 AM - 01:00 PM',
    vehicle: 'WP CBF 5602',
    status: 'Needs Vehicle',
    items: [
      { name: 'Metal Fasteners', quantity: 200, unit: 'Kg' },
    ],
    notes: 'Heavy cargo',
  },
  {
    id: 'BK-1043',
    bookingNumber: 'BK-1043',
    route: 'Kandy → Galle',
    origin: 'Kandy Branch Store',
    destination: 'Galle Store',
    destinationStore: 'Kandy Branch',
    requestedBy: 'T. Peris',
    scheduledTime: 'Today, 14:15',
    date: '11/05/2026',
    timeOfDay: 'Afternoon (12 PM - 4 PM)',
    slot: '11:30 AM - 01:00 PM',
    vehicle: 'WP CAB 1820',
    status: 'Confirmed',
    items: [
      { name: 'Boxes of Fabric', quantity: 60, unit: 'Boxes' },
    ],
    notes: '',
  },
  {
    id: 'BK-1042',
    bookingNumber: 'BK-1042',
    route: 'Colombo → Kandy',
    origin: 'Colombo Central Store',
    destination: 'Kandy Branch Store',
    destinationStore: 'Colombo Central',
    requestedBy: 'R. Senanayake',
    scheduledTime: 'Today, 15:00',
    date: '11/05/2026',
    timeOfDay: 'Afternoon (12 PM - 4 PM)',
    slot: '11:30 AM - 01:00 PM',
    vehicle: 'Not assigned',
    status: 'Confirmed',
    items: [
      { name: 'Boxes of Fabric', quantity: 40, unit: 'Boxes' },
      { name: 'Packaging Cartons', quantity: 60, unit: 'Boxes' },
    ],
    notes: '',
  },
  {
    id: 'BK-1041',
    bookingNumber: 'BK-1041',
    route: 'Colombo → Kandy',
    origin: 'Colombo Central Store',
    destination: 'Kandy Branch Store',
    destinationStore: 'Kandy Branch',
    requestedBy: 'P. Alwis',
    scheduledTime: 'Yesterday, 16:30',
    date: '11/04/2026',
    timeOfDay: 'Afternoon (12 PM - 4 PM)',
    slot: '02:30 PM - 04:00 PM',
    vehicle: 'WP CAA 9021',
    status: 'Confirmed',
    items: [{ name: 'Boxes of Fabric', quantity: 30, unit: 'Boxes' }],
  },
  {
    id: 'BK-1040',
    bookingNumber: 'BK-1040',
    route: 'Galle → Colombo',
    origin: 'Galle Store',
    destination: 'Colombo Central Store',
    destinationStore: 'Colombo Central',
    requestedBy: 'K. Mendis',
    scheduledTime: 'Nov 03, 08:00',
    date: '11/03/2026',
    timeOfDay: 'Morning (8 AM - 12 PM)',
    slot: '08:30 AM - 10:00 AM',
    vehicle: 'WP CAB 4821',
    status: 'Waiting for Approval',
    items: [{ name: 'Raw Cotton Bales', quantity: 15, unit: 'Bales' }],
  },
  {
    id: 'BK-1039',
    bookingNumber: 'BK-1039',
    route: 'Kandy → Galle',
    origin: 'Kandy Branch Store',
    destination: 'Galle Store',
    destinationStore: 'Galle Store',
    requestedBy: 'S. Rathnayake',
    scheduledTime: 'Nov 02, 14:00',
    date: '11/02/2026',
    timeOfDay: 'Afternoon (12 PM - 4 PM)',
    slot: '11:30 AM - 01:00 PM',
    vehicle: 'WP CBF 5602',
    status: 'Confirmed',
    items: [{ name: 'Finished Garments', quantity: 90, unit: 'Pcs' }],
  },
  {
    id: 'BK-1038',
    bookingNumber: 'BK-1038',
    route: 'Colombo → Galle',
    origin: 'Colombo Central Store',
    destination: 'Galle Store',
    destinationStore: 'Galle Store',
    requestedBy: 'N. Perera',
    scheduledTime: 'Nov 02, 10:00',
    date: '11/02/2026',
    timeOfDay: 'Morning (8 AM - 12 PM)',
    slot: '08:30 AM - 10:00 AM',
    vehicle: 'WP CAA 1942',
    status: 'On the Way',
    items: [{ name: 'Packaging Cartons', quantity: 50, unit: 'Boxes' }],
  },
  {
    id: 'BK-1037',
    bookingNumber: 'BK-1037',
    route: 'Kandy → Colombo',
    origin: 'Kandy Branch Store',
    destination: 'Colombo Central Store',
    destinationStore: 'Colombo Central',
    requestedBy: 'M. Fernando',
    scheduledTime: 'Nov 01, 11:00',
    date: '11/01/2026',
    timeOfDay: 'Morning (8 AM - 12 PM)',
    slot: '11:30 AM - 01:00 PM',
    vehicle: 'WP CAB 1820',
    status: 'On the Way',
    items: [{ name: 'Boxes of Fabric', quantity: 100, unit: 'Boxes' }],
  },
  {
    id: 'BK-1036',
    bookingNumber: 'BK-1036',
    route: 'Galle → Kandy',
    origin: 'Galle Store',
    destination: 'Kandy Branch Store',
    destinationStore: 'Kandy Branch',
    requestedBy: 'T. Peris',
    scheduledTime: 'Nov 01, 09:30',
    date: '11/01/2026',
    timeOfDay: 'Morning (8 AM - 12 PM)',
    slot: '08:30 AM - 10:00 AM',
    vehicle: 'WP CAA 9021',
    status: 'Confirmed',
    items: [{ name: 'Metal Fasteners', quantity: 120, unit: 'Kg' }],
  },
  {
    id: 'BK-1035',
    bookingNumber: 'BK-1035',
    route: 'Colombo → Kandy',
    origin: 'Colombo Central Store',
    destination: 'Kandy Branch Store',
    destinationStore: 'Kandy Branch',
    requestedBy: 'Yasith Wijesinghe',
    scheduledTime: 'Oct 31, 15:00',
    date: '10/31/2026',
    timeOfDay: 'Afternoon (12 PM - 4 PM)',
    slot: '02:30 PM - 04:00 PM',
    vehicle: 'WP CBF 5602',
    status: 'Confirmed',
    items: [{ name: 'Boxes of Fabric', quantity: 75, unit: 'Boxes' }],
  },
];

const STORAGE_KEY = 'smart_fleet_approved_bookings_v2';

const getInitialState = () => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch (e) {
    console.error(e);
  }
  return INITIAL_BOOKINGS;
};

const BookingContext = createContext(null);

function reducer(state, action) {
  let updated;
  switch (action.type) {
    case 'CREATE_BOOKING':
      updated = [action.payload, ...state];
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      } catch (e) {}
      return updated;

    case 'UPDATE_BOOKING':
      updated = state.map((b) => (b.id === action.payload.id ? { ...b, ...action.payload } : b));
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      } catch (e) {}
      return updated;

    case 'DELETE_BOOKING':
      updated = state.filter((b) => b.id !== action.payload);
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      } catch (e) {}
      return updated;

    default:
      return state;
  }
}

export function BookingProvider({ children }) {
  const [bookings, dispatch] = useReducer(reducer, null, getInitialState);

  const createBooking = useCallback((bookingData) => {
    const newId = `BK-${1049 + bookings.length}`;
    const originShort = bookingData.origin?.includes('Colombo') ? 'Colombo' : 'Kandy';
    const destShort = bookingData.destination?.includes('Kandy') ? 'Kandy' : bookingData.destination?.includes('Galle') ? 'Galle' : 'Colombo';

    const newBooking = {
      id: newId,
      bookingNumber: newId,
      route: `${originShort} → ${destShort}`,
      origin: bookingData.origin || 'Colombo Central Store',
      destination: bookingData.destination || 'Kandy Branch Store',
      destinationStore: bookingData.origin?.includes('Colombo') ? 'Colombo Central' : 'Kandy Branch',
      requestedBy: 'Yasith Wijesinghe',
      scheduledTime: `Today, ${bookingData.slot?.split(' - ')[0] || '08:30'}`,
      date: bookingData.date || '11/05/2026',
      timeOfDay: bookingData.timeOfDay || 'Morning (8 AM - 12 PM)',
      slot: bookingData.slot || '08:30 AM - 10:00 AM',
      vehicle: 'Not assigned',
      status: 'Waiting for Approval',
      items: bookingData.items || [],
      notes: bookingData.notes || '',
    };

    dispatch({ type: 'CREATE_BOOKING', payload: newBooking });
    return newBooking;
  }, [bookings.length]);

  const updateBooking = useCallback((id, updatedData) => {
    dispatch({ type: 'UPDATE_BOOKING', payload: { id, ...updatedData } });
  }, []);

  const deleteBooking = useCallback((id) => {
    dispatch({ type: 'DELETE_BOOKING', payload: id });
  }, []);

  return (
    <BookingContext.Provider
      value={{
        bookings,
        createBooking,
        updateBooking,
        deleteBooking,
        stores: STORES,
        presetItems: PRESET_ITEMS,
        timeSlots: TIME_SLOTS,
      }}
    >
      {children}
    </BookingContext.Provider>
  );
}

export function useBookings() {
  const ctx = useContext(BookingContext);
  if (!ctx) throw new Error('useBookings must be used within BookingProvider');
  return ctx;
}
