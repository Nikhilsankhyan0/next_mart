/**
 * Recommendations API Service
 * ─────────────────────────────
 * All recommendation calls go through the Node backend proxy
 * at /api/v1/recommendations/* which forwards to Flask :5001
 *
 * Falls back gracefully if ML service is unavailable.
 */

import api from "./client";

export const recommendApi = {
  // Personalized feed for a logged-in user
  forUser: (userId, topN = 12) =>
    api.get(`/recommendations/user/${userId}`, { params: { top_n: topN } })
       .then((r) => r.data)
       .catch(() => ({ recommendations: [] })),

  // Content-based similar products (TF-IDF cosine)
  similar: (productId, topN = 8) =>
    api.get(`/recommendations/similar/${productId}`, { params: { top_n: topN } })
       .then((r) => r.data)
       .catch(() => ({ recommendations: [] })),

  // Frequently bought together (co-purchase matrix)
  frequentlyBought: (productId, topN = 5) =>
    api.get(`/recommendations/frequently-bought/${productId}`, { params: { top_n: topN } })
       .then((r) => r.data)
       .catch(() => ({ recommendations: [] })),

  // Recently viewed (user-specific)
  recentlyViewed: (userId, topN = 8) =>
    api.get(`/recommendations/recently-viewed/${userId}`, { params: { top_n: topN } })
       .then((r) => r.data)
       .catch(() => ({ recently_viewed: [] })),

  // Trending products (popularity-based)
  trending: (topN = 10, category = null) =>
    api.get("/recommendations/trending", {
      params: { top_n: topN, ...(category ? { category } : {}) },
    }).then((r) => r.data)
      .catch(() => ({ recommendations: [] })),

  // Top deals (sorted by discount %)
  deals: (topN = 10) =>
    api.get("/recommendations/deals", { params: { top_n: topN } })
       .then((r) => r.data)
       .catch(() => ({ recommendations: [] })),

  // Track recommendation interaction (fire-and-forget, never throws)
  track: (productId, action, recType = "direct", sessionId = null) => {
    if (!productId || !action) return Promise.resolve(null);
    return api.post("/recommendations/track", {
      product_id: productId,
      action,
      rec_type:   recType,
      session_id: sessionId || getSessionId(),
    }).then((r) => r.data).catch(() => null); // swallow errors silently
  },
};

// ── Session ID for anonymous tracking ────────────────────────
export function getSessionId() {
  let sid = sessionStorage.getItem("nexmart_session");
  if (!sid) {
    sid = `sess_${Math.random().toString(36).substring(2, 12)}_${Date.now()}`;
    sessionStorage.setItem("nexmart_session", sid);
  }
  return sid;
}
