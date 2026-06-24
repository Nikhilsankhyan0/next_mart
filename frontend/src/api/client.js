/**
 * Axios Base Client
 * ──────────────────
 * - Attaches JWT token to every request
 * - Handles 401 by clearing tokens and redirecting to login
 * - Logs requests in development mode
 */

import axios from "axios";

const BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api/v1";

// ── Token helpers ─────────────────────────────────────────────
export const getToken    = ()  => localStorage.getItem("nexmart_token");
export const clearTokens = ()  => {
  localStorage.removeItem("nexmart_token");
  localStorage.removeItem("nexmart_refresh");
  localStorage.removeItem("nexmart_user");
  localStorage.removeItem("nexmart_seller");
  localStorage.removeItem("nexmart_seller_token");
};

// ── Create axios instance ─────────────────────────────────────
const api = axios.create({
  baseURL: BASE_URL,
  timeout: 15000,
  headers: { "Content-Type": "application/json" },
});

// ── Request interceptor: attach Bearer token ──────────────────
api.interceptors.request.use(
  (config) => {
    const token = getToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    if (import.meta.env.DEV) {
      console.log(`→ ${config.method?.toUpperCase()} ${config.url}`);
    }
    return config;
  },
  (err) => Promise.reject(err)
);

// ── Response interceptor: handle errors ──────────────────────
api.interceptors.response.use(
  (response) => response,
  (error) => {
    // Token expired or invalid → clear and go to login
    if (error.response?.status === 401) {
      const isAuthRoute = error.config?.url?.includes("/auth/login") ||
                          error.config?.url?.includes("/auth/register");
      if (!isAuthRoute) {
        clearTokens();
        // Only redirect if not already on login page
        if (!window.location.pathname.includes("/login") &&
            !window.location.pathname.includes("/seller/login")) {
          window.location.href = "/login";
        }
      }
    }

    // Normalise error message
    const message = error.response?.data?.message ||
                    error.response?.data?.error   ||
                    error.message                  ||
                    "Network error";
    const err     = new Error(message);
    err.status    = error.response?.status;
    err.errors    = error.response?.data?.errors || null;
    return Promise.reject(err);
  }
);

export default api;
