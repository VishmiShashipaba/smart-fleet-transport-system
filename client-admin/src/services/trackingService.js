import api from "./api";

export const getLiveVehicles = async () => {
  const { data: response } = await api.get("/tracking/vehicles");
  if (!response?.success || !Array.isArray(response.data)) {
    throw new Error("The tracking API returned an invalid vehicle list.");
  }
  return response.data;
};
