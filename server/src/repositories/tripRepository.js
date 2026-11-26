
import Trip from "../models/Trip.js";

const create = async (tripData) => {
  return await Trip.create(tripData);
};

const findAll = async (filters = {}) => {
  return await Trip.find(filters).sort({ createdAt: -1 });
};

const findById = async (id) => {
  return await Trip.findById(id);
};

const updateById = async (id, updateData) => {
  return await Trip.findByIdAndUpdate(id, updateData, {
    new: true,
    runValidators: true,
  });
};

const deleteById = async (id) => {
  return await Trip.findByIdAndDelete(id);
};

const countByDate = async (date) => {
  return await Trip.countDocuments({ date });
};

const countByStatus = async (status) => {
  return await Trip.countDocuments({ status });
};

const tripRepository = {
  create,
  findAll,
  findById,
  updateById,
  deleteById,
  countByDate,
  countByStatus,
};

export default tripRepository;
