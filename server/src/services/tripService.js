import tripRepository from '../repositories/tripRepository.js';

class TripService {
  /**
   * Get all trips with flexible filtering and search
   */
  async getAllTrips(query = {}) {
    const filter = {};

    // Filter by type (Dispatches / Deliveries / Outbound / Inbound)
    if (query.type && query.type !== 'All') {
      filter.type = query.type;
    }

    // Filter by Status
    if (query.status && query.status !== 'All') {
      filter.status = query.status;
    }

    // Filter by Loading Bay
    if (query.bay) {
      filter.bay = query.bay;
    }

    // Filter by Date
    if (query.date) {
      filter.date = query.date;
    }

    // Search query across tripNumber, route, vehicle, driver, destination
    if (query.search && query.search.trim() !== '') {
      const searchRegex = new RegExp(query.search.trim(), 'i');
      filter.$or = [
        { tripNumber: searchRegex },
        { route: searchRegex },
        { vehicle: searchRegex },
        { driver: searchRegex },
        { origin: searchRegex },
        { destination: searchRegex },
      ];
    }

    const sort = { plannedStart: 1 };
    const limit = query.limit ? parseInt(query.limit, 10) : 0;
    const skip = query.page && limit ? (parseInt(query.page, 10) - 1) * limit : 0;

    const [trips, total] = await Promise.all([
      tripRepository.findAll(filter, sort, limit, skip),
      tripRepository.count(filter),
    ]);

    return {
      trips,
      total,
      page: query.page ? parseInt(query.page, 10) : 1,
      totalPages: limit > 0 ? Math.ceil(total / limit) : 1,
    };
  }

  /**
   * Get trip by ID or Trip Number
   */
  async getTripById(id) {
    const trip = await tripRepository.findById(id);
    if (!trip) {
      const err = new Error(`Trip with identifier '${id}' not found`);
      err.status = 404;
      throw err;
    }
    return trip;
  }

  /**
   * Create a new Trip (Schedule booking, dock reservation)
   */
  async createTrip(tripData) {
    // Generate tripNumber if not provided
    if (!tripData.tripNumber) {
      const count = await tripRepository.count();
      tripData.tripNumber = `TR-${1050 + count}`;
    }

    // Set planned times if missing
    if (!tripData.plannedStart) {
      tripData.plannedStart = new Date();
    }
    if (!tripData.plannedEnd) {
      const end = new Date(tripData.plannedStart);
      end.setHours(end.getHours() + 2);
      tripData.plannedEnd = end;
    }

    // Default route string
    if (!tripData.route && tripData.origin && tripData.destination) {
      tripData.route = `${tripData.origin} → ${tripData.destination}`;
    }

    // Default date string
    if (!tripData.date) {
      tripData.date = new Date().toISOString().split('T')[0];
    }

    return await tripRepository.create(tripData);
  }

  /**
   * Update Trip Details
   */
  async updateTrip(id, updateData) {
    const updated = await tripRepository.update(id, updateData);
    if (!updated) {
      const err = new Error(`Trip with identifier '${id}' not found`);
      err.status = 404;
      throw err;
    }
    return updated;
  }

  /**
   * Delete / Cancel Trip
   */
  async deleteTrip(id) {
    const deleted = await tripRepository.delete(id);
    if (!deleted) {
      const err = new Error(`Trip with identifier '${id}' not found`);
      err.status = 404;
      throw err;
    }
    return { success: true, message: `Trip ${deleted.tripNumber} deleted successfully` };
  }

  /**
   * Update Trip Status with lifecycle timestamps
   */
  async updateTripStatus(id, newStatus, meta = {}) {
    const validStatuses = [
      'Scheduled',
      'Loading',
      'At Gate',
      'In transit',
      'Delayed',
      'Completed',
      'Cancelled',
      'Confirmed',
    ];

    if (!validStatuses.includes(newStatus)) {
      const err = new Error(`Invalid status '${newStatus}'. Allowed: ${validStatuses.join(', ')}`);
      err.status = 400;
      throw err;
    }

    const updates = { status: newStatus };

    if (newStatus === 'Loading' || newStatus === 'In transit') {
      updates.actualStart = meta.actualStart || new Date();
    } else if (newStatus === 'Completed') {
      updates.actualEnd = meta.actualEnd || new Date();
    } else if (newStatus === 'Cancelled') {
      updates.isCancelled = true;
    }

    return await this.updateTrip(id, updates);
  }

  /**
   * Verify Goods Handover and Release Truck
   */
  async verifyGoodsHandover(id, handoverData) {
    const trip = await this.getTripById(id);

    const updates = {};

    // Update items checklist if provided
    if (Array.isArray(handoverData.items)) {
      updates.items = handoverData.items.map((it) => {
        const isDamaged = it.condition === 'Damaged';
        const countMismatch = it.countedQty !== it.expectedQty;
        return {
          ...it,
          status: isDamaged || countMismatch ? 'Discrepancy' : 'Verified',
        };
      });
    }

    // Update notes
    if (handoverData.notes !== undefined) {
      updates.notes = handoverData.notes;
    }

    // Verification signatures
    updates.verifiedBy = {
      driverVerified: handoverData.driverVerified !== false,
      driverPin: handoverData.driverPin || '****',
      storeStaff: handoverData.storeStaff || 'Yasith Wijesinghe',
      staffRole: handoverData.staffRole || 'Store Manager',
      verifiedAt: new Date(),
    };

    // If released, update trip status
    if (handoverData.releaseTruck) {
      updates.status = trip.type === 'Deliveries' ? 'Completed' : 'In transit';
      updates.actualStart = trip.actualStart || new Date();
      if (trip.type === 'Deliveries') {
        updates.actualEnd = new Date();
      }
    }

    return await this.updateTrip(id, updates);
  }

  /**
   * Sprint 2 Core Requirement: Today's Trips Count & Aggregation
   */
  async getTodayTripsCount(dateString) {
    const today = dateString || new Date().toISOString().split('T')[0];

    const allTodayTrips = await tripRepository.findTodayTrips(today);

    let dispatches = 0;
    let deliveries = 0;
    let inTransit = 0;
    let loading = 0;
    let completed = 0;
    let delayed = 0;
    let scheduled = 0;
    let atGate = 0;
    let itemsPendingCheck = 0;

    const bayUsage = {
      'Bay 1': { busy: false, trip: null },
      'Bay 2': { busy: false, trip: null },
      'Bay 3': { busy: false, trip: null },
    };

    allTodayTrips.forEach((trip) => {
      // Dispatches vs Deliveries
      if (trip.type === 'Dispatches' || trip.type === 'Outbound') {
        dispatches++;
      } else {
        deliveries++;
      }

      // Status counters
      if (trip.status === 'In transit') inTransit++;
      else if (trip.status === 'Loading') loading++;
      else if (trip.status === 'Completed') completed++;
      else if (trip.status === 'Delayed') delayed++;
      else if (trip.status === 'At Gate') atGate++;
      else scheduled++;

      // Items to check count
      if (Array.isArray(trip.items)) {
        trip.items.forEach((item) => {
          if (item.status === 'Pending' || item.status === 'Discrepancy') {
            itemsPendingCheck++;
          }
        });
      }

      // Bay status
      if (trip.bay && bayUsage[trip.bay] && (trip.status === 'Loading' || trip.status === 'At Gate')) {
        bayUsage[trip.bay].busy = true;
        bayUsage[trip.bay].trip = trip.tripNumber;
      }
    });

    const freeBaysCount = Object.values(bayUsage).filter((b) => !b.busy).length;

    return {
      date: today,
      totalTrips: allTodayTrips.length,
      dispatchesToday: dispatches,
      deliveriesComingIn: deliveries,
      activeInTransit: inTransit,
      currentlyLoading: loading,
      atGate,
      completedToday: completed,
      delayedToday: delayed,
      scheduledToday: scheduled,
      itemsToCheckPending: itemsPendingCheck,
      loadingBaysAvailable: `${freeBaysCount} of 3 free`,
      freeBaysCount,
      bayUsage,
    };
  }

  /**
   * Live Bay Schedule Timeline for Bay 1, Bay 2, Bay 3
   */
  async getBaySchedule(dateString, facility = 'Colombo Central') {
    const today = dateString || new Date().toISOString().split('T')[0];
    const trips = await tripRepository.findTodayTrips(today);

    const baySlots = {
      facility,
      date: today,
      bays: {
        bay1: {
          name: 'Bay 1',
          description: 'Large Trucks & Heavy Ramp',
          status: 'Active',
          slots: [],
        },
        bay2: {
          name: 'Bay 2',
          description: 'Medium Trucks & Pallet Dock',
          status: 'Truck Waiting',
          slots: [],
        },
        bay3: {
          name: 'Bay 3',
          description: 'Express Vans & Parcels',
          status: 'Available',
          slots: [],
        },
      },
      upcomingArrivals: trips.map((t) => ({
        id: t.id,
        tripNumber: t.tripNumber,
        time: t.scheduledTime,
        bay: t.bay,
        vehicle: `${t.vehicle} (${t.vehicleType || 'Truck'})`,
        driver: t.driver,
        route: t.route || `${t.origin} → ${t.destination}`,
        movementType: t.type === 'Dispatches' || t.type === 'Outbound' ? 'Outbound Delivery' : 'Inbound Shipment',
        status: t.status,
      })),
    };

    // Populate bay slots
    trips.forEach((t) => {
      const bayKey = t.bay === 'Bay 1' ? 'bay1' : t.bay === 'Bay 2' ? 'bay2' : 'bay3';
      baySlots.bays[bayKey].slots.push({
        id: t.id,
        time: t.scheduledTime,
        vehicle: t.vehicle,
        details: t.route,
        status: t.status,
      });
    });

    return baySlots;
  }
}

export default new TripService();
