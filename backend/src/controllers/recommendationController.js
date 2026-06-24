/**
 * Recommendations Controller
 * ───────────────────────────
 * Thin proxy layer: validates request → calls ML service → returns result.
 * Each function handles one recommendation type.
 */

const mlService   = require("../utils/mlService");
const { success, error, asyncHandler } = require("../utils/response");

// ── GET /recommendations/user/:userId ─────────────────────────
exports.getPersonalized = asyncHandler(async (req, res) => {
  const userId = parseInt(req.params.userId);
  const topN   = Math.min(30, parseInt(req.query.top_n) || 12);

  const result = await mlService.getPersonalized(userId, topN);
  if (!result.success) return error(res, result.error, result.status || 503);
  return success(res, result.data?.data || result.data);
});

// ── GET /recommendations/similar/:productId ───────────────────
exports.getSimilar = asyncHandler(async (req, res) => {
  const productId = parseInt(req.params.productId);
  const topN      = Math.min(20, parseInt(req.query.top_n) || 8);

  const result = await mlService.getSimilar(productId, topN);
  if (!result.success) return error(res, result.error, result.status || 503);
  return success(res, result.data?.data || result.data);
});

// ── GET /recommendations/frequently-bought/:productId ─────────
exports.getFrequentlyBought = asyncHandler(async (req, res) => {
  const productId = parseInt(req.params.productId);
  const topN      = Math.min(10, parseInt(req.query.top_n) || 5);

  const result = await mlService.getFrequentlyBought(productId, topN);
  if (!result.success) return error(res, result.error, result.status || 503);
  return success(res, result.data?.data || result.data);
});

// ── GET /recommendations/recently-viewed/:userId ──────────────
exports.getRecentlyViewed = asyncHandler(async (req, res) => {
  const userId = parseInt(req.params.userId);
  const topN   = Math.min(20, parseInt(req.query.top_n) || 8);

  const result = await mlService.getRecentlyViewed(userId, topN);
  if (!result.success) return error(res, result.error, result.status || 503);
  return success(res, result.data?.data || result.data);
});

// ── GET /recommendations/trending ────────────────────────────
exports.getTrending = asyncHandler(async (req, res) => {
  const topN     = Math.min(30, parseInt(req.query.top_n) || 10);
  const category = req.query.category || null;

  const result = await mlService.getTrending(topN, category);
  if (!result.success) return error(res, result.error, result.status || 503);
  return success(res, result.data?.data || result.data);
});

// ── GET /recommendations/deals ────────────────────────────────
exports.getDeals = asyncHandler(async (req, res) => {
  const topN = Math.min(20, parseInt(req.query.top_n) || 10);

  const result = await mlService.getDeals(topN);
  if (!result.success) return error(res, result.error, result.status || 503);
  return success(res, result.data?.data || result.data);
});

// ── POST /recommendations/track ───────────────────────────────
exports.trackEvent = asyncHandler(async (req, res) => {
  const { product_id, action, rec_type, session_id } = req.body;
  const userId = req.user?.id || null;

  if (!product_id || !action) {
    return error(res, "product_id and action are required.", 400);
  }

  const validActions  = ["impression", "click", "add_to_cart", "purchase", "wishlist", "review"];
  if (!validActions.includes(action)) {
    return error(res, `Invalid action. Must be: ${validActions.join(", ")}`, 400);
  }

  // Fire-and-forget to ML service
  mlService.track(userId, product_id, action, rec_type || "direct");

  return success(res, { tracked: true }, "Event tracked.", 201);
});
