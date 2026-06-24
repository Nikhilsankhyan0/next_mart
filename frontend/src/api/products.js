/**
 * Products, Cart & Orders API Services
 */

import api from "./client";

// ── Products ──────────────────────────────────────────────────
export const productsApi = {
  list: (params = {}) =>
    api.get("/products", { params }).then((r) => r.data),

  getOne: (id) =>
    api.get(`/products/${id}`).then((r) => r.data),

  getCategories: () =>
    api.get("/products/categories").then((r) => r.data),

  getReviews: (id, params = {}) =>
    api.get(`/products/${id}/reviews`, { params }).then((r) => r.data),

  addReview: (id, data) =>
    api.post(`/products/${id}/reviews`, data).then((r) => r.data),

  // Seller operations
  getMyProducts: (params = {}) =>
    api.get("/products/seller/mine", { params }).then((r) => r.data),

  create: (formData) =>
    api.post("/products", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    }).then((r) => r.data),

  update: (id, formData) =>
    api.put(`/products/${id}`, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    }).then((r) => r.data),

  delete: (id) =>
    api.delete(`/products/${id}`).then((r) => r.data),

  deleteImage: (productId, imageId) =>
    api.delete(`/products/${productId}/images/${imageId}`).then((r) => r.data),
};

// ── Cart ──────────────────────────────────────────────────────
export const cartApi = {
  get: () =>
    api.get("/cart").then((r) => r.data),

  add: (product_id, quantity = 1) =>
    api.post("/cart", { product_id, quantity }).then((r) => r.data),

  update: (product_id, quantity) =>
    api.put(`/cart/${product_id}`, { quantity }).then((r) => r.data),

  remove: (product_id) =>
    api.delete(`/cart/${product_id}`).then((r) => r.data),

  clear: () =>
    api.delete("/cart").then((r) => r.data),

  getWishlist: () =>
    api.get("/cart/wishlist").then((r) => r.data),

  toggleWishlist: (product_id) =>
    api.post("/cart/wishlist", { product_id }).then((r) => r.data),
};

// ── Orders ────────────────────────────────────────────────────
export const ordersApi = {
  place: (data) =>
    api.post("/orders", data).then((r) => r.data),

  getMyOrders: (params = {}) =>
    api.get("/orders/my", { params }).then((r) => r.data),

  getOne: (id) =>
    api.get(`/orders/my/${id}`).then((r) => r.data),

  cancel: (id) =>
    api.patch(`/orders/my/${id}/cancel`).then((r) => r.data),

  getSellerOrders: (params = {}) =>
    api.get("/orders/seller", { params }).then((r) => r.data),

  updateStatus: (orderId, status) =>
    api.patch(`/orders/seller/${orderId}/status`, { status }).then((r) => r.data),
};
