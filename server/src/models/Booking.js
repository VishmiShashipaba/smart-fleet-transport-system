
import mongoose from "mongoose";

const bookingSchema = new mongoose.Schema(
  {
    requester: {
      type: String,
      required: true,
      trim: true,
    },

    store: {
      type: String,
      required: true,
      trim: true,
    },

    pickupLocation: {
      type: String,
      required: true,
      trim: true,
    },

    destination: {
      type: String,
      required: true,
      trim: true,
    },

    date: {
      type: String,
      required: true,
    },

    time: {
      type: String,
      required: true,
    },

    // Required cargo weight in kilograms
    cargoRequiredKg: {
      type: Number,
      required: true,
      min: 0,
      default: 0,
    },

    vehicle: {
      type: String,
      required: true,
      default: "Not Assigned",
      trim: true,
    },

    status: {
      type: String,
      enum: [
        "Pending",
        "Approved",
        "Vehicle Assigned",
        "In Transit",
        "Completed",
        "Rejected",
      ],
      default: "Pending",
    },
  },
  {
    timestamps: true,
  }
);

const Booking = mongoose.model("Booking", bookingSchema);

export default Booking;
