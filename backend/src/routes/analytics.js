const router = require("express").Router();
const ctrl   = require("../controllers/analyticsController");
const { protectSeller, protect, adminOnly } = require("../middleware/auth");

// ── Seller analytics (all require seller JWT) ─────────────
router.use("/seller", protectSeller);

router.get("/seller/dashboard",         ctrl.getDashboardSummary);
router.get("/seller/revenue",           ctrl.getRevenueChart);
router.get("/seller/top-products",      ctrl.getTopProducts);
router.get("/seller/stock-alerts",      ctrl.getStockAlerts);
router.get("/seller/categories",        ctrl.getCategoryBreakdown);
router.get("/seller/orders/breakdown",  ctrl.getOrderStatusBreakdown);
router.get("/seller/recommendations",   ctrl.getRecommendationPerformance);

// ── Admin analytics ───────────────────────────────────────
router.get("/platform", protect, adminOnly, ctrl.getPlatformAnalytics);

module.exports = router;
