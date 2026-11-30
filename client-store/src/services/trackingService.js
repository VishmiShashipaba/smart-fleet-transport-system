import api from "./api";

export const getLiveVehicles = async () => {
  const { data } = await api.get("/tracking/vehicles");

  if (!data.success || !Array.isArray(data.data)) {
    throw new Error("Invalid tracking API response");
  }

  return data.data;
};