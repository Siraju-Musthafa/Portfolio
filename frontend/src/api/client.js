import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "http://localhost:8000/api/",

  timeout: 120000, // 2 minutes
});

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("adminAccess");
    const url = (config.url || "").replace(/^\/+/, "");

    if (url.startsWith("admin/") && !url.startsWith("admin/login/")) {
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    }

    if (config.data instanceof FormData) {
      delete config.headers["Content-Type"];
    }

    return config;
  },
  (error) => Promise.reject(error),
);

export default api;
