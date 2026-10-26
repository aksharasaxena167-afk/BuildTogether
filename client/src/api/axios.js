import axios from "axios";

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000/api"
});

export const assetUrl = (value) => value?.startsWith("/") ? `${api.defaults.baseURL.replace(/\/api\/?$/, "")}${value}` : value;

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("buildtogether_token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => Promise.reject(error.response?.data || error)
);
