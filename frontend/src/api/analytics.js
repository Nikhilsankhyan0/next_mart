/**
 * Analytics API Service
 * Seller dashboard data and recommendation performance metrics.
 */

import api from "./client";

export const analyticsApi = {
  // ── Seller dashboard ───────────────────────────────────────
  getDashboard: () =>
    api.get("/analytics/seller/dashboard").then((r) => r.data),

  getRevenueChart: (months = 6) =>
    api.get("/analytics/seller/revenue", { params: { months } }).then((r) => r.data),

  getTopProducts: (limit = 10, days = 30) =>
    api.get("/analytics/seller/top-products", { params: { limit, days } }).then((r) => r.data),

  getStockAlerts: (threshold = 10) =>
    api.get("/analytics/seller/stock-alerts", { params: { threshold } }).then((r) => r.data),

  getCategoryBreakdown: () =>
    api.get("/analytics/seller/categories").then((r) => r.data),

  getOrderBreakdown: () =>
    api.get("/analytics/seller/orders/breakdown").then((r) => r.data),

  getRecommendationPerformance: (days = 30) =>
    api.get("/analytics/seller/recommendations", { params: { days } }).then((r) => r.data),
};
