import axios from "axios";

const api = axios.create({
  baseURL: "/api/",
  timeout: 20000,
});

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("adminAccess");

    // Attach the token to all admin API requests,
    // except the login request.
    const url = (config.url || "").replace(/^\/+/, "");

    if (url.startsWith("admin/") && !url.startsWith("admin/login/")) {
      if (token) {
        config.headers.set
          ? config.headers.set("Authorization", `Bearer ${token}`)
          : (config.headers.Authorization = `Bearer ${token}`);
      } else {
        console.error("Admin access token is missing!");
      }
    }

    // Keep multipart uploads working.
    if (typeof FormData !== "undefined" && config.data instanceof FormData) {
      if (config.headers.delete) {
        config.headers.delete("Content-Type");
      } else {
        delete config.headers["Content-Type"];
        delete config.headers["content-type"];
      }
    }

    return config;
  },
  (error) => Promise.reject(error),
);

export default api;
