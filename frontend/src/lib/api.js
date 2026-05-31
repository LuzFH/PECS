import axios from "axios";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
export const API_BASE = `${BACKEND_URL}/api`;

export const api = axios.create({
  baseURL: API_BASE,
  headers: { "Content-Type": "application/json" },
});

export const fetchPictograms = async () => {
  const { data } = await api.get("/pictograms");
  return data;
};

export const fetchAdminStatus = async () => {
  const { data } = await api.get("/admin/status");
  return data;
};

export const setupAdmin = async (pin) => {
  const { data } = await api.post("/admin/setup", { pin });
  return data;
};

export const verifyAdmin = async (pin) => {
  const { data } = await api.post("/admin/verify", { pin });
  return data;
};

export const createPictogram = async (payload, pin) => {
  const { data } = await api.post("/pictograms", payload, {
    headers: { "X-Admin-Pin": pin },
  });
  return data;
};

export const deletePictogram = async (id, pin) => {
  await api.delete(`/pictograms/${id}`, {
    headers: { "X-Admin-Pin": pin },
  });
};
