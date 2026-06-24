/**
 * Auth API Service
 * ─────────────────
 * User and seller authentication calls.
 */

import api from "./client";

// ── User auth ─────────────────────────────────────────────────
export const authApi = {
  register: (data) =>
    api.post("/auth/register", data).then((r) => r.data),

  login: (email, password) =>
    api.post("/auth/login", { email, password }).then((r) => r.data),

  logout: () => {
    localStorage.removeItem("nexmart_token");
    localStorage.removeItem("nexmart_refresh");
    localStorage.removeItem("nexmart_user");
    return Promise.resolve();
  },

  getProfile: () =>
    api.get("/auth/me").then((r) => r.data),

  updateProfile: (data) =>
    api.put("/auth/me", data).then((r) => r.data),

  changePassword: (current_password, new_password) =>
    api.put("/auth/me/password", { current_password, new_password }).then((r) => r.data),

  forgotPassword: (email) =>
    api.post("/auth/forgot-password", { email }).then((r) => r.data),

  resetPassword: (token, email, password) =>
    api.post("/auth/reset-password", { token, email, password }).then((r) => r.data),

  getAddresses: () =>
    api.get("/auth/addresses").then((r) => r.data),

  addAddress: (data) =>
    api.post("/auth/addresses", data).then((r) => r.data),

  deleteAddress: (id) =>
    api.delete(`/auth/addresses/${id}`).then((r) => r.data),
};

// ── Seller auth ───────────────────────────────────────────────
export const sellerAuthApi = {
  register: (data) =>
    api.post("/seller/auth/register", data).then((r) => r.data),

  login: (email, password) =>
    api.post("/seller/auth/login", { email, password }).then((r) => r.data),

  logout: () => {
    localStorage.removeItem("nexmart_seller_token");
    localStorage.removeItem("nexmart_seller");
    localStorage.removeItem("nexmart_token"); // also clear main token
    return Promise.resolve();
  },

  getProfile: () =>
    api.get("/seller/auth/me").then((r) => r.data),

  updateProfile: (data) =>
    api.put("/seller/auth/me", data).then((r) => r.data),

  forgotPassword: (email) =>
    api.post("/seller/auth/forgot-password", { email }).then((r) => r.data),

  resetPassword: (token, email, password) =>
    api.post("/seller/auth/reset-password", { token, email, password }).then((r) => r.data),
};
