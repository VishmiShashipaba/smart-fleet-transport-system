import Trip from '../models/Trip.js';

class TripRepository {
  /**
   * Find trips with optional filter, sorting, and pagination
   */
  async findAll(filter = {}, sort = { plannedStart: 1 }, limit = 0, skip = 0) {
    let query = Trip.find(filter).sort(sort);
    if (skip > 0) query = query.skip(skip);
    if (limit > 0) query = query.limit(limit);
    return await query.exec();
  }

  /**
   * Find a trip by its MongoDB _id or tripNumber
   */
  async findById(id) {
    if (id.match(/^[0-9a-fA-F]{24}$/)) {
      return await Trip.findById(id).exec();
    }
    return await Trip.findOne({ tripNumber: id }).exec();
  }

  /**
   * Find a trip by its exact tripNumber (e.g. TR-1048)
   */
  async findByTripNumber(tripNumber) {
    return await Trip.findOne({ tripNumber }).exec();
  }

  /**
   * Find trips by booking ID
   */
  async findByBookingId(bookingId) {
    return await Trip.find({ bookingId }).sort({ plannedStart: 1 }).exec();
  }

  /**
   * Find trips scheduled for a specific date or today
   */
  async findTodayTrips(dateString) {
    const filter = {};
    if (dateString) {
      filter.date = dateString;
    }
    return await Trip.find(filter).sort({ plannedStart: 1 }).exec();
  }

  /**
   * Find trips by loading bay and date
   */
  async findByBay(bay, dateString) {
    const filter = { bay };
    if (dateString) {
      filter.date = dateString;
    }
    return await Trip.find(filter).sort({ plannedStart: 1 }).exec();
  }

  /**
   * Create a new trip
   */
  async create(tripData) {
    const trip = new Trip(tripData);
    return await trip.save();
  }

  /**
   * Update a trip by its ID
   */
  async update(id, updateData) {
    const filter = id.match(/^[0-9a-fA-F]{24}$/) ? { _id: id } : { tripNumber: id };
    return await Trip.findOneAndUpdate(filter, updateData, {
      returnDocument: 'after',
      runValidators: true,
    }).exec();
  }

  /**
   * Delete / Cancel a trip by ID
   */
  async delete(id) {
    const filter = id.match(/^[0-9a-fA-F]{24}$/) ? { _id: id } : { tripNumber: id };
    return await Trip.findOneAndDelete(filter).exec();
  }

  /**
   * Count documents matching filter
   */
  async count(filter = {}) {
    return await Trip.countDocuments(filter).exec();
  }

  /**
   * Aggregation: group trip counts by status for a given date
   */
  async countByStatus(dateString) {
    const match = {};
    if (dateString) match.date = dateString;

    const results = await Trip.aggregate([
      { $match: match },
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]);

    const counts = {};
    results.forEach((r) => {
      counts[r._id] = r.count;
    });
    return counts;
  }
}

export default new TripRepository();
