import api from "./axios";

export const getVisitPrescriptionApi = (identifier) => {
  return api.get(`/api/pharmacy/prescription/${identifier}`);
};

export const createPharmacyOrderApi = (payload) => {
  return api.post("/api/pharmacy/orders", payload);
};