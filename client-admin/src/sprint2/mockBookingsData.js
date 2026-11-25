/**
 * Sprint 2 (Nov 10-13) - Oditha: Booking Filters, Search, Booking Approval UI
 * Mock dataset of 18 transportation bookings across Colombo Central, Kandy, and Galle stores.
 */

export const SPRINT2_STORES = [
  { id: 'STR-01', name: 'Colombo Central', code: 'CDC-01', city: 'Colombo Fort' },
  { id: 'STR-02', name: 'Kandy Branch', code: 'NRH-02', city: 'Kandy Central' },
  { id: 'STR-03', name: 'Galle Store', code: 'SRT-03', city: 'Galle Industrial Zone' }
];

export const SPRINT2_VEHICLES_REF = [
  { id: 'VH-101', regNumber: 'WP CAB 4821', makeModel: 'Mercedes-Benz Sprinter 314', type: 'Light Cargo Van', maxWeightKg: 1400, coldSupported: false, status: 'AVAILABLE' },
  { id: 'VH-102', regNumber: 'WP-NB-8824', makeModel: 'Isuzu Elf NLR 85', type: 'Medium Box Truck', maxWeightKg: 3500, coldSupported: false, status: 'ON_TRIP' },
  { id: 'VH-103', regNumber: 'CP-LK-3094', makeModel: 'Hino 300 Dual-Temp', type: 'Refrigerated Truck', maxWeightKg: 4200, coldSupported: true, status: 'AVAILABLE' },
  { id: 'VH-104', regNumber: 'SP-NC-5120', makeModel: 'Mitsubishi Fuso Canter', type: 'Heavy Duty Box Truck', maxWeightKg: 6000, coldSupported: false, status: 'AVAILABLE' },
  { id: 'VH-106', regNumber: 'WP-EV-9901', makeModel: 'Volvo FL Electric', type: 'Eco Heavy Hauler (EV)', maxWeightKg: 7500, coldSupported: false, status: 'AVAILABLE' },
  { id: 'VH-108', regNumber: 'SP-FR-2244', makeModel: 'Isuzu Forward FTR', type: 'High-Capacity Cold Lorry', maxWeightKg: 8000, coldSupported: true, status: 'AVAILABLE' }
];

export const INITIAL_BOOKINGS = [
  {
    id: 'BK-1048',
    bookingRef: 'BK-1048',
    originStore: 'STR-01',
    originName: 'Colombo Central',
    destinationStore: 'STR-02',
    destinationName: 'Kandy Branch',
    requestedBy: 'N. Perera',
    requesterPhone: '+94 77 123 4567',
    department: 'Central Warehouse Dispatch',
    pickupTime: 'Today, 08:30',
    requestedDate: '2026-11-11',
    timeSlot: '08:30 - 10:00 AM',
    assignedVehicle: 'WP CAB 4821',
    vehicleModel: 'Mercedes-Benz Sprinter 314',
    status: 'CONFIRMED', // CONFIRMED, PENDING, IN_TRANSIT, NEEDS_VEHICLE, REJECTED
    priority: 'HIGH',
    requiresColdStorage: false,
    totalWeightKg: 1150,
    totalVolumeM3: 6.8,
    totalPallets: 4,
    items: [
      { name: 'Finished Mechanical Assemblies', quantity: 3, unitWeight: 250, unitVol: 1.2 },
      { name: 'Assembly Tooling Kits', quantity: 4, unitWeight: 100, unitVol: 0.8 }
    ],
    purpose: 'Urgent replacement components for Kandy packaging line.',
    approvalDetails: {
      approvedBy: 'Oditha (Coordinator)',
      approvedAt: '2026-11-10 04:30 PM',
      notes: 'Vehicle capacity verified. Priority dock slot reserved at Colombo Central.'
    }
  },
  {
    id: 'BK-1049',
    bookingRef: 'BK-1049',
    originStore: 'STR-01',
    originName: 'Colombo Central',
    destinationStore: 'STR-03',
    destinationName: 'Galle Store',
    requestedBy: 'K. Silva',
    requesterPhone: '+94 71 889 4432',
    department: 'Raw Material Inventory',
    pickupTime: 'Today, 10:00',
    requestedDate: '2026-11-11',
    timeSlot: '10:00 - 12:30 PM',
    assignedVehicle: 'WP-NB-8824',
    vehicleModel: 'Isuzu Elf NLR 85',
    status: 'PENDING',
    priority: 'NORMAL',
    requiresColdStorage: false,
    totalWeightKg: 2400,
    totalVolumeM3: 12.0,
    totalPallets: 6,
    items: [
      { name: 'Industrial Resin Drums', quantity: 4, unitWeight: 480, unitVol: 1.1 },
      { name: 'Corrugated Packaging Bales', quantity: 10, unitWeight: 48, unitVol: 0.7 }
    ],
    purpose: 'Stock replenishment for southern production center.',
    approvalDetails: null
  },
  {
    id: 'BK-1050',
    bookingRef: 'BK-1050',
    originStore: 'STR-02',
    originName: 'Kandy Branch',
    destinationStore: 'STR-01',
    destinationName: 'Colombo Central',
    requestedBy: 'A. Fernando',
    requesterPhone: '+94 76 331 9901',
    department: 'Plant Operations',
    pickupTime: 'Today, 11:30',
    requestedDate: '2026-11-11',
    timeSlot: '11:30 - 02:00 PM',
    assignedVehicle: 'WP CAB 4821',
    vehicleModel: 'Mercedes-Benz Sprinter 314',
    status: 'IN_TRANSIT',
    priority: 'HIGH',
    requiresColdStorage: false,
    totalWeightKg: 850,
    totalVolumeM3: 5.2,
    totalPallets: 3,
    items: [
      { name: 'Precision Calibrated Gauges', quantity: 6, unitWeight: 75, unitVol: 0.5 },
      { name: 'Machined Brass Fittings', quantity: 8, unitWeight: 50, unitVol: 0.25 }
    ],
    purpose: 'Quality assurance batch dispatch to Colombo Central QC lab.',
    approvalDetails: {
      approvedBy: 'Oditha (Coordinator)',
      approvedAt: '2026-11-10 09:15 AM',
      notes: 'Driver Kamal Perera dispatched at 11:30 AM.'
    }
  },
  {
    id: 'BK-1051',
    bookingRef: 'BK-1051',
    originStore: 'STR-03',
    originName: 'Galle Store',
    destinationStore: 'STR-02',
    destinationName: 'Kandy Branch',
    requestedBy: 'M. Bandara',
    requesterPhone: '+94 72 445 1190',
    department: 'Store Logistics',
    pickupTime: 'Today, 14:00',
    requestedDate: '2026-11-11',
    timeSlot: '02:00 - 04:30 PM',
    assignedVehicle: 'Unassigned',
    vehicleModel: 'None Assigned',
    status: 'NEEDS_VEHICLE',
    priority: 'NORMAL',
    requiresColdStorage: false,
    totalWeightKg: 3100,
    totalVolumeM3: 15.5,
    totalPallets: 7,
    items: [
      { name: 'Heavy Structural Fasteners', quantity: 6, unitWeight: 350, unitVol: 0.9 },
      { name: 'Galvanized Sheet Bundles', quantity: 5, unitWeight: 200, unitVol: 1.0 }
    ],
    purpose: 'Scheduled transfer for plant expansion project.',
    approvalDetails: {
      approvedBy: 'Oditha (Coordinator)',
      approvedAt: '2026-11-10 02:00 PM',
      notes: 'Booking approved; awaiting heavy truck availability at Galle.'
    }
  },
  {
    id: 'BK-1052',
    bookingRef: 'BK-1052',
    originStore: 'STR-01',
    originName: 'Colombo Central',
    destinationStore: 'STR-02',
    destinationName: 'Kandy Branch',
    requestedBy: 'Dr. S. Jayasuriya',
    requesterPhone: '+94 77 992 1104',
    department: 'Healthcare & Chemical Stores',
    pickupTime: 'Today, 15:30',
    requestedDate: '2026-11-11',
    timeSlot: '03:30 - 05:00 PM',
    assignedVehicle: 'Unassigned',
    vehicleModel: 'Refrigerated Lorry Required',
    status: 'PENDING',
    priority: 'URGENT_COLD',
    requiresColdStorage: true,
    totalWeightKg: 1320,
    totalVolumeM3: 7.8,
    totalPallets: 5,
    items: [
      { name: 'Cold-Chain Biological Reagents', quantity: 8, unitWeight: 90, unitVol: 0.55 },
      { name: 'Pharmaceutical Supplies (+4°C)', quantity: 12, unitWeight: 50, unitVol: 0.3 }
    ],
    purpose: 'STRICT TEMPERATURE REFRIGERATION REQUIRED (-5°C to +4°C). Biological stability test reagents.',
    approvalDetails: null
  },
  {
    id: 'BK-1053',
    bookingRef: 'BK-1053',
    originStore: 'STR-02',
    originName: 'Kandy Branch',
    destinationStore: 'STR-03',
    destinationName: 'Galle Store',
    requestedBy: 'D. Jayawardena',
    requesterPhone: '+94 78 554 2219',
    department: 'Electrical Division',
    pickupTime: 'Tomorrow, 08:30',
    requestedDate: '2026-11-12',
    timeSlot: '08:30 - 11:00 AM',
    assignedVehicle: 'CP-LK-3094',
    vehicleModel: 'Hino 300 Dual-Temp',
    status: 'CONFIRMED',
    priority: 'NORMAL',
    requiresColdStorage: false,
    totalWeightKg: 1800,
    totalVolumeM3: 9.4,
    totalPallets: 5,
    items: [
      { name: 'Power Distribution Breakers', quantity: 15, unitWeight: 80, unitVol: 0.4 },
      { name: 'Armored Cable Coils', quantity: 6, unitWeight: 100, unitVol: 0.55 }
    ],
    purpose: 'Factory electrical overhaul shipment.',
    approvalDetails: {
      approvedBy: 'Oditha (Coordinator)',
      approvedAt: '2026-11-10 11:20 AM',
      notes: 'Capacity verified for CP-LK-3094.'
    }
  },
  {
    id: 'BK-1054',
    bookingRef: 'BK-1054',
    originStore: 'STR-01',
    originName: 'Colombo Central',
    destinationStore: 'STR-02',
    destinationName: 'Kandy Branch',
    requestedBy: 'N. Perera',
    requesterPhone: '+94 77 123 4567',
    department: 'Central Warehouse Dispatch',
    pickupTime: 'Tomorrow, 10:00',
    requestedDate: '2026-11-12',
    timeSlot: '10:00 - 12:00 PM',
    assignedVehicle: 'SP-NC-5120',
    vehicleModel: 'Mitsubishi Fuso Canter',
    status: 'CONFIRMED',
    priority: 'HIGH',
    requiresColdStorage: false,
    totalWeightKg: 4200,
    totalVolumeM3: 18.0,
    totalPallets: 9,
    items: [
      { name: 'Heavy Alloy Billets', quantity: 6, unitWeight: 500, unitVol: 0.8 },
      { name: 'Hydraulic Actuators', quantity: 4, unitWeight: 300, unitVol: 1.2 }
    ],
    purpose: 'Heavy manufacturing stock transfer.',
    approvalDetails: {
      approvedBy: 'Oditha (Coordinator)',
      approvedAt: '2026-11-11 08:00 AM',
      notes: 'Fuso Canter 6,000 kg capacity verified (70% load).'
    }
  },
  {
    id: 'BK-1055',
    bookingRef: 'BK-1055',
    originStore: 'STR-03',
    originName: 'Galle Store',
    destinationStore: 'STR-01',
    destinationName: 'Colombo Central',
    requestedBy: 'S. Wickramasinghe',
    requesterPhone: '+94 70 223 8812',
    department: 'Assembly Line Supply',
    pickupTime: 'Tomorrow, 13:00',
    requestedDate: '2026-11-12',
    timeSlot: '01:00 - 03:30 PM',
    assignedVehicle: 'WP-EV-9901',
    vehicleModel: 'Volvo FL Electric',
    status: 'CONFIRMED',
    priority: 'NORMAL',
    requiresColdStorage: false,
    totalWeightKg: 5200,
    totalVolumeM3: 22.0,
    totalPallets: 12,
    items: [
      { name: 'Finished Gearbox Assemblies', quantity: 12, unitWeight: 350, unitVol: 1.4 },
      { name: 'Corrugated Packaging Material', quantity: 20, unitWeight: 50, unitVol: 0.25 }
    ],
    purpose: 'Standard inter-store transfer for final vehicle assembly.',
    approvalDetails: {
      approvedBy: 'Oditha (Coordinator)',
      approvedAt: '2026-11-11 09:30 AM',
      notes: 'Assigned to Volvo FL Electric hauler.'
    }
  },
  {
    id: 'BK-1056',
    bookingRef: 'BK-1056',
    originStore: 'STR-02',
    originName: 'Kandy Branch',
    destinationStore: 'STR-01',
    destinationName: 'Colombo Central',
    requestedBy: 'T. Samarasinghe',
    requesterPhone: '+94 77 881 2290',
    department: 'Maintenance & Spares',
    pickupTime: 'Tomorrow, 15:00',
    requestedDate: '2026-11-12',
    timeSlot: '03:00 - 05:30 PM',
    assignedVehicle: 'Unassigned',
    vehicleModel: 'To Be Allocated',
    status: 'PENDING',
    priority: 'NORMAL',
    requiresColdStorage: false,
    totalWeightKg: 1950,
    totalVolumeM3: 8.5,
    totalPallets: 4,
    items: [
      { name: 'Overhauled Machine Spindles', quantity: 5, unitWeight: 250, unitVol: 0.9 },
      { name: 'Pneumatic Valves and Regulators', quantity: 14, unitWeight: 50, unitVol: 0.3 }
    ],
    purpose: 'Return of overhauled machine parts to central store.',
    approvalDetails: null
  },
  {
    id: 'BK-1057',
    bookingRef: 'BK-1057',
    originStore: 'STR-01',
    originName: 'Colombo Central',
    destinationStore: 'STR-03',
    destinationName: 'Galle Store',
    requestedBy: 'K. Silva',
    requesterPhone: '+94 71 889 4432',
    department: 'Raw Material Inventory',
    pickupTime: 'Nov 13, 08:00',
    requestedDate: '2026-11-13',
    timeSlot: '08:00 - 10:30 AM',
    assignedVehicle: 'Unassigned',
    vehicleModel: 'Needs Light Van',
    status: 'NEEDS_VEHICLE',
    priority: 'LOW',
    requiresColdStorage: false,
    totalWeightKg: 650,
    totalVolumeM3: 3.8,
    totalPallets: 2,
    items: [
      { name: 'Office Stationeries & Log Books', quantity: 15, unitWeight: 20, unitVol: 0.15 },
      { name: 'Safety Protective Gear (PPE)', quantity: 10, unitWeight: 35, unitVol: 0.15 }
    ],
    purpose: 'Routine monthly supplies for Galle administrative team.',
    approvalDetails: {
      approvedBy: 'Oditha (Coordinator)',
      approvedAt: '2026-11-11 10:15 AM',
      notes: 'Approved. Light van pending assignment.'
    }
  },
  {
    id: 'BK-1058',
    bookingRef: 'BK-1058',
    originStore: 'STR-03',
    originName: 'Galle Store',
    destinationStore: 'STR-02',
    destinationName: 'Kandy Branch',
    requestedBy: 'P. Jayasinghe',
    requesterPhone: '+94 71 556 7789',
    department: 'Cold Storage Unit',
    pickupTime: 'Nov 13, 09:30',
    requestedDate: '2026-11-13',
    timeSlot: '09:30 - 12:00 PM',
    assignedVehicle: 'SP-FR-2244',
    vehicleModel: 'Isuzu Forward FTR Reefer',
    status: 'CONFIRMED',
    priority: 'HIGH',
    requiresColdStorage: true,
    totalWeightKg: 3800,
    totalVolumeM3: 16.5,
    totalPallets: 8,
    items: [
      { name: 'Chilled Chemical Catalysts (-15°C)', quantity: 10, unitWeight: 250, unitVol: 1.1 },
      { name: 'Food Facility Rations', quantity: 20, unitWeight: 65, unitVol: 0.25 }
    ],
    purpose: 'Cold storage stock transfer between Galle depot and Kandy hub.',
    approvalDetails: {
      approvedBy: 'Oditha (Coordinator)',
      approvedAt: '2026-11-11 11:45 AM',
      notes: 'Assigned to Isuzu Forward FTR Reefer Lorry.'
    }
  },
  {
    id: 'BK-1059',
    bookingRef: 'BK-1059',
    originStore: 'STR-01',
    originName: 'Colombo Central',
    destinationStore: 'STR-02',
    destinationName: 'Kandy Branch',
    requestedBy: 'N. Perera',
    requesterPhone: '+94 77 123 4567',
    department: 'Central Warehouse Dispatch',
    pickupTime: 'Nov 13, 11:00',
    requestedDate: '2026-11-13',
    timeSlot: '11:00 - 01:30 PM',
    assignedVehicle: 'WP CAB 4821',
    vehicleModel: 'Mercedes-Benz Sprinter 314',
    status: 'CONFIRMED',
    priority: 'NORMAL',
    requiresColdStorage: false,
    totalWeightKg: 980,
    totalVolumeM3: 5.6,
    totalPallets: 3,
    items: [
      { name: 'Fastener Assortment Packs', quantity: 12, unitWeight: 40, unitVol: 0.2 },
      { name: 'Hydraulic Seal Kits', quantity: 20, unitWeight: 25, unitVol: 0.15 }
    ],
    purpose: 'Routine spare parts replenishment.',
    approvalDetails: {
      approvedBy: 'Oditha (Coordinator)',
      approvedAt: '2026-11-11 12:30 PM',
      notes: 'Standard approval.'
    }
  },
  {
    id: 'BK-1060',
    bookingRef: 'BK-1060',
    originStore: 'STR-02',
    originName: 'Kandy Branch',
    destinationStore: 'STR-01',
    destinationName: 'Colombo Central',
    requestedBy: 'A. Fernando',
    requesterPhone: '+94 76 331 9901',
    department: 'Plant Operations',
    pickupTime: 'Nov 13, 14:00',
    requestedDate: '2026-11-13',
    timeSlot: '02:00 - 04:30 PM',
    assignedVehicle: 'WP-NB-8824',
    vehicleModel: 'Isuzu Elf NLR 85',
    status: 'CONFIRMED',
    priority: 'HIGH',
    requiresColdStorage: false,
    totalWeightKg: 2900,
    totalVolumeM3: 13.5,
    totalPallets: 7,
    items: [
      { name: 'Processed Aluminum Sheets', quantity: 8, unitWeight: 250, unitVol: 0.9 },
      { name: 'Pre-machined Housings', quantity: 6, unitWeight: 150, unitVol: 0.7 }
    ],
    purpose: 'Delivery of raw aluminum stock to central fabricator.',
    approvalDetails: {
      approvedBy: 'Oditha (Coordinator)',
      approvedAt: '2026-11-11 01:00 PM',
      notes: 'Assigned to Isuzu Elf.'
    }
  },
  {
    id: 'BK-1061',
    bookingRef: 'BK-1061',
    originStore: 'STR-01',
    originName: 'Colombo Central',
    destinationStore: 'STR-03',
    destinationName: 'Galle Store',
    requestedBy: 'K. Silva',
    requesterPhone: '+94 71 889 4432',
    department: 'Raw Material Inventory',
    pickupTime: 'Nov 14, 08:30',
    requestedDate: '2026-11-14',
    timeSlot: '08:30 - 11:00 AM',
    assignedVehicle: 'Unassigned',
    vehicleModel: 'None Assigned',
    status: 'PENDING',
    priority: 'NORMAL',
    requiresColdStorage: false,
    totalWeightKg: 1650,
    totalVolumeM3: 8.2,
    totalPallets: 4,
    items: [
      { name: 'Industrial Lubricant Pails', quantity: 30, unitWeight: 35, unitVol: 0.15 },
      { name: 'Heavy Duty Greasing Pumps', quantity: 4, unitWeight: 150, unitVol: 0.9 }
    ],
    purpose: 'Semi-annual lubrication refill for Galle production equipment.',
    approvalDetails: null
  },
  {
    id: 'BK-1062',
    bookingRef: 'BK-1062',
    originStore: 'STR-03',
    originName: 'Galle Store',
    destinationStore: 'STR-01',
    destinationName: 'Colombo Central',
    requestedBy: 'M. Bandara',
    requesterPhone: '+94 72 445 1190',
    department: 'Store Logistics',
    pickupTime: 'Nov 14, 10:30',
    requestedDate: '2026-11-14',
    timeSlot: '10:30 - 01:00 PM',
    assignedVehicle: 'SP-NC-5120',
    vehicleModel: 'Mitsubishi Fuso Canter',
    status: 'CONFIRMED',
    priority: 'NORMAL',
    requiresColdStorage: false,
    totalWeightKg: 3400,
    totalVolumeM3: 16.0,
    totalPallets: 8,
    items: [
      { name: 'Standard Pallets of Rubber Seals', quantity: 8, unitWeight: 400, unitVol: 1.8 },
      { name: 'Molded Gaskets Crates', quantity: 5, unitWeight: 40, unitVol: 0.3 }
    ],
    purpose: 'Transfer of rubber molding output to central distribution.',
    approvalDetails: {
      approvedBy: 'Oditha (Coordinator)',
      approvedAt: '2026-11-11 02:00 PM',
      notes: 'Capacity verified.'
    }
  },
  {
    id: 'BK-1063',
    bookingRef: 'BK-1063',
    originStore: 'STR-02',
    originName: 'Kandy Branch',
    destinationStore: 'STR-03',
    destinationName: 'Galle Store',
    requestedBy: 'D. Jayawardena',
    requesterPhone: '+94 78 554 2219',
    department: 'Electrical Division',
    pickupTime: 'Nov 14, 13:00',
    requestedDate: '2026-11-14',
    timeSlot: '01:00 - 03:30 PM',
    assignedVehicle: 'Unassigned',
    vehicleModel: 'To Be Allocated',
    status: 'NEEDS_VEHICLE',
    priority: 'HIGH',
    requiresColdStorage: false,
    totalWeightKg: 2800,
    totalVolumeM3: 13.0,
    totalPallets: 6,
    items: [
      { name: 'Industrial Inverter Units', quantity: 4, unitWeight: 450, unitVol: 1.8 },
      { name: 'Lithium Backup Modules', quantity: 8, unitWeight: 125, unitVol: 0.7 }
    ],
    purpose: 'Urgent solar energy plant backup installation.',
    approvalDetails: {
      approvedBy: 'Oditha (Coordinator)',
      approvedAt: '2026-11-11 02:30 PM',
      notes: 'Approved by Oditha; coordinating suitable 3.5T truck.'
    }
  },
  {
    id: 'BK-1064',
    bookingRef: 'BK-1064',
    originStore: 'STR-01',
    originName: 'Colombo Central',
    destinationStore: 'STR-02',
    destinationName: 'Kandy Branch',
    requestedBy: 'N. Perera',
    requesterPhone: '+94 77 123 4567',
    department: 'Central Warehouse Dispatch',
    pickupTime: 'Nov 15, 08:30',
    requestedDate: '2026-11-15',
    timeSlot: '08:30 - 11:00 AM',
    assignedVehicle: 'WP CAB 4821',
    vehicleModel: 'Mercedes-Benz Sprinter 314',
    status: 'CONFIRMED',
    priority: 'NORMAL',
    requiresColdStorage: false,
    totalWeightKg: 1200,
    totalVolumeM3: 6.4,
    totalPallets: 4,
    items: [
      { name: 'Pneumatic Hose Reels', quantity: 10, unitWeight: 60, unitVol: 0.3 },
      { name: 'Filter Regulators', quantity: 15, unitWeight: 40, unitVol: 0.2 }
    ],
    purpose: 'Routine workshop replenishment.',
    approvalDetails: {
      approvedBy: 'Oditha (Coordinator)',
      approvedAt: '2026-11-11 03:00 PM',
      notes: 'Approved.'
    }
  },
  {
    id: 'BK-1065',
    bookingRef: 'BK-1065',
    originStore: 'STR-03',
    originName: 'Galle Store',
    destinationStore: 'STR-01',
    destinationName: 'Colombo Central',
    requestedBy: 'S. Wickramasinghe',
    requesterPhone: '+94 70 223 8812',
    department: 'Assembly Line Supply',
    pickupTime: 'Nov 15, 11:30',
    requestedDate: '2026-11-15',
    timeSlot: '11:30 - 02:00 PM',
    assignedVehicle: 'WP-EV-9901',
    vehicleModel: 'Volvo FL Electric',
    status: 'CONFIRMED',
    priority: 'HIGH',
    requiresColdStorage: false,
    totalWeightKg: 6200,
    totalVolumeM3: 26.0,
    totalPallets: 14,
    items: [
      { name: 'Structural Steel Chassis Members', quantity: 8, unitWeight: 650, unitVol: 2.5 },
      { name: 'Reinforced Crossbeams', quantity: 10, unitWeight: 100, unitVol: 0.6 }
    ],
    purpose: 'Main factory line monthly quota delivery.',
    approvalDetails: {
      approvedBy: 'Oditha (Coordinator)',
      approvedAt: '2026-11-11 03:45 PM',
      notes: 'Heavy payload confirmed for Volvo FL Electric.'
    }
  }
];

