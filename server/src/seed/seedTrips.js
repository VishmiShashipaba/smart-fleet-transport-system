import 'dotenv/config';
import mongoose from 'mongoose';
import connectDB from '../config/db.js';
import Trip from '../models/Trip.js';
import logger from '../utils/logger.js';

const initialTrips = [
  {
    tripNumber: 'TR-1048',
    bookingId: 'BK-1048',
    origin: 'Colombo Central Store',
    destination: 'Kandy Branch Store',
    route: 'Colombo → Kandy',
    date: new Date().toISOString().split('T')[0],
    scheduledTime: '08:30 AM',
    plannedStart: new Date(new Date().setHours(8, 30, 0, 0)),
    plannedEnd: new Date(new Date().setHours(11, 30, 0, 0)),
    actualStart: new Date(new Date().setHours(8, 35, 0, 0)),
    bay: 'Bay 1',
    vehicle: 'WP CAB 4821',
    vehicleType: '16T Isuzu',
    driver: 'Sunil Shantha',
    driverPhone: '+94 77 123 4567',
    type: 'Dispatches',
    status: 'Loading',
    items: [
      {
        name: 'High-Grade Textile Rolls (Blue)',
        code: 'RM-402',
        expectedQty: 120,
        countedQty: 120,
        unit: 'Cartons',
        condition: 'Good Condition',
        status: 'Verified',
      },
      {
        name: 'Corrugated Cardboard Boxes #4',
        code: 'PKG-110',
        expectedQty: 45,
        countedQty: 45,
        unit: 'Bundles',
        condition: 'Good Condition',
        status: 'Verified',
      },
      {
        name: 'Industrial Thread Cones (Pack 24)',
        code: 'MT-204',
        expectedQty: 30,
        countedQty: 30,
        unit: 'Crates',
        condition: 'Damaged',
        status: 'Discrepancy',
      },
    ],
    notes: '2 boxes slightly torn, approved by supervisor',
    verifiedBy: {
      driverVerified: true,
      driverPin: '****',
      storeStaff: 'Yasith Wijesinghe',
      staffRole: 'Store Manager',
      verifiedAt: new Date(),
    },
  },
  {
    tripNumber: 'BK-1047',
    bookingId: 'BK-1047',
    origin: 'Galle Store',
    destination: 'Colombo Central Store',
    route: 'Galle → Colombo',
    date: new Date().toISOString().split('T')[0],
    scheduledTime: '09:15 AM',
    plannedStart: new Date(new Date().setHours(9, 15, 0, 0)),
    plannedEnd: new Date(new Date().setHours(12, 15, 0, 0)),
    bay: 'Bay 2',
    vehicle: 'BK-1047',
    vehicleType: '10T Curtain-side',
    driver: 'Manjula Fernando',
    driverPhone: '+94 75 432 1987',
    type: 'Deliveries',
    status: 'At Gate',
    items: [
      {
        name: 'Raw Cotton Bales (Grade A)',
        code: 'RM-101',
        expectedQty: 45,
        countedQty: 45,
        unit: 'Bales',
        condition: 'Good Condition',
        status: 'Verified',
      },
    ],
    notes: 'Arrived at Gate 2, waiting for pallet dock clearance.',
  },
  {
    tripNumber: 'BK-1046',
    bookingId: 'BK-1046',
    origin: 'Kandy Branch Store',
    destination: 'Colombo Central Store',
    route: 'Kandy → Colombo',
    date: new Date().toISOString().split('T')[0],
    scheduledTime: '10:00 AM',
    plannedStart: new Date(new Date().setHours(10, 0, 0, 0)),
    plannedEnd: new Date(new Date().setHours(13, 0, 0, 0)),
    bay: 'Bay 1',
    vehicle: 'NP CAA 1942',
    vehicleType: '24T Prime Mover',
    driver: 'Anura Jayasinghe',
    driverPhone: '+94 71 234 5678',
    type: 'Deliveries',
    status: 'Confirmed',
    items: [
      {
        name: 'Boxes of Fabric',
        code: 'TX-102',
        expectedQty: 80,
        countedQty: 80,
        unit: 'Boxes',
        condition: 'Good Condition',
        status: 'Verified',
      },
      {
        name: 'Finished Garments',
        code: 'FG-301',
        expectedQty: 120,
        countedQty: 120,
        unit: 'Pcs',
        condition: 'Good Condition',
        status: 'Verified',
      },
    ],
    notes: 'Heavy prime mover transfer, fork-lift required.',
  },
  {
    tripNumber: 'BK-1045',
    bookingId: 'BK-1045',
    origin: 'Colombo Central Store',
    destination: 'Galle Store',
    route: 'Colombo → Galle',
    date: new Date().toISOString().split('T')[0],
    scheduledTime: '11:30 AM',
    plannedStart: new Date(new Date().setHours(11, 30, 0, 0)),
    plannedEnd: new Date(new Date().setHours(14, 0, 0, 0)),
    bay: 'Bay 3',
    vehicle: 'WP DA 7182',
    vehicleType: 'Toyota HiAce',
    driver: 'Sunil Rathnayake',
    driverPhone: '+94 71 889 0012',
    type: 'Dispatches',
    status: 'Scheduled',
    items: [
      {
        name: 'Finished Garments (Polo Shirts)',
        code: 'FG-901',
        expectedQty: 150,
        countedQty: 150,
        unit: 'Cartons',
        condition: 'Good Condition',
        status: 'Verified',
      },
    ],
    notes: 'Express courier delivery for retail store replenishment.',
  },
  {
    tripNumber: 'TR-1043',
    bookingId: 'BK-1043',
    origin: 'Kandy Regional Depot',
    destination: 'Colombo Central Store',
    route: 'Kandy → Colombo',
    date: new Date().toISOString().split('T')[0],
    scheduledTime: '01:00 PM',
    plannedStart: new Date(new Date().setHours(13, 0, 0, 0)),
    plannedEnd: new Date(new Date().setHours(16, 0, 0, 0)),
    actualStart: new Date(new Date().setHours(13, 10, 0, 0)),
    bay: 'Bay 1',
    vehicle: 'TR-1043',
    vehicleType: '16T Rigid Truck',
    driver: 'T. M. Peris',
    driverPhone: '+94 76 998 1234',
    type: 'Deliveries',
    status: 'In transit',
    items: [
      {
        name: 'Industrial Thread Cones',
        code: 'MT-204',
        expectedQty: 60,
        countedQty: 60,
        unit: 'Crates',
        condition: 'Good Condition',
        status: 'Verified',
      },
    ],
    notes: 'In transit on A1 highway near Warakapola.',
  },
];

const seedTrips = async () => {
  try {
    await connectDB();
    try {
      await Trip.collection.dropIndex('code_1');
      logger.info('Dropped legacy code_1 index from trips collection');
    } catch (e) {}

    logger.info('Clearing existing trips...');
    await Trip.deleteMany({});

    logger.info(`Inserting ${initialTrips.length} seed trips...`);
    const inserted = await Trip.insertMany(initialTrips);
    logger.info(`Successfully seeded ${inserted.length} trips!`);

    await mongoose.connection.close();
    process.exit(0);
  } catch (err) {
    logger.error('Failed to seed trips:', err);
    process.exit(1);
  }
};

seedTrips();
