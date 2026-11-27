import api from "./api";

// Create a new trip
export const createTrip = async (tripData) => {
  const response = await api.post("/trips", tripData);
  return response.data;
};

// Get all trips
export const getAllTrips = async (filters = {}) => {
  const response = await api.get("/trips", {
    params: filters,
  });
  return response.data;
};

// Get trip by ID
export const getTripById = async (id) => {
  const response = await api.get(`/trips/${id}`);
  return response.data;
};

// Update trip
export const updateTrip = async (id, tripData) => {
  const response = await api.put(`/trips/${id}`, tripData);
  return response.data;
};

// Delete trip
export const deleteTrip = async (id) => {
  const response = await api.delete(`/trips/${id}`);
  return response.data;
};

// Get today's trips count
export const getTodayTripsCount = async () => {
  const response = await api.get("/trips/today/count");
  return response.data;
};