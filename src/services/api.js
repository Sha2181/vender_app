import axios from "axios";

const api = axios.create({
  baseURL: "https://hyperlocal-backend-sp1b.onrender.com/api",
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("vendor_token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default api;