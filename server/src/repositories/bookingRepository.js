import Booking from "../models/Booking.js";

const create = async (bookingData) => {
  return await Booking.create(bookingData);
};

const findAll = async (filters = {}) => {
  return await Booking.find(filters).sort({ createdAt: -1 });
};

const findById = async (id) => {
  return await Booking.findById(id);
};

const updateById = async (id, updateData) => {
  return await Booking.findByIdAndUpdate(id, updateData, {
    new: true,
    runValidators: true,
  });
};

const deleteById = async (id) => {
  return await Booking.findByIdAndDelete(id);
};

const countByStatus = async (status) => {
  return await Booking.countDocuments({ status });
};

const bookingRepository = {
  create,
  findAll,
  findById,
  updateById,
  deleteById,
  countByStatus,
};

export default bookingRepository;