import api from "./api";

export const getLiveVehicles = async () => {
  const { data } = await api.get("/tracking/vehicles");
  return data;
};
