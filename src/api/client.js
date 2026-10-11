import axios from "axios";

// In production, connects to Render backend. In local dev, can be configured via VITE_API_URL
export const API_BASE_URL =
  import.meta.env.VITE_API_URL || "https://deepguard-backend-a55o.onrender.com";

const api = axios.create({
  baseURL: API_BASE_URL,
});

// Automatically inject JWT Bearer token into outgoing requests
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Handle expired or invalid tokens globally
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      const url = error.config?.url || "";
      if (!url.includes("/api/auth/login") && !url.includes("/api/auth/register")) {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        window.dispatchEvent(new CustomEvent("deepguard_session_expired"));
      }
    }
    return Promise.reject(error);
  }
);

export default api;
