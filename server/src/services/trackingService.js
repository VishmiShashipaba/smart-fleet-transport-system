
import bookingRepository from "../repositories/bookingRepository.js";

const getLiveVehicles = async () => {
  const bookings = await bookingRepository.findAll({
    status: { $in: ["Vehicle Assigned", "In Transit"] },
    vehicle: { $nin: ["Not Assigned", ""] },
  });

  return bookings.map((booking) => ({
    id: booking._id.toString(),
    plate: booking.vehicle,
    driver: "Driver details unavailable",

    // GPS integration is not connected yet.
    lat: null,
    lng: null,
    speed: null,
    lastUpdate: null,
    delayMinutes: 0,
    locationAvailable: false,

    trip: {
      id: booking._id.toString(),
      route: `${booking.pickupLocation} → ${booking.destination}`,
      nextStop: booking.destination,
      eta: null,
      progress: 0,
      stops: [],
    },

    booking: {
      id: booking._id.toString(),
      requester: booking.requester,
      store: booking.store,
      pickupLocation: booking.pickupLocation,
      destination: booking.destination,
      status: booking.status,
      cargoRequiredKg: booking.cargoRequiredKg,
      date: booking.date,
      time: booking.time,
    },
  }));
};

const trackingService = { getLiveVehicles };

export default trackingService;
