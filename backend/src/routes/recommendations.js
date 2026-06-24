/**
 * Recommendation Routes
 * ─────────────────────
 * All proxied to Flask ML service via mlService.js
 */

const router = require("express").Router();
const ctrl   = require("../controllers/recommendationController");
const { optionalAuth, protect } = require("../middleware/auth");
const { body } = require("express-validator");
const { validate } = require("../middleware/validate");

// Public routes
router.get("/trending",                   ctrl.getTrending);
router.get("/deals",                      ctrl.getDeals);
router.get("/similar/:productId",         optionalAuth, ctrl.getSimilar);
router.get("/frequently-bought/:productId", optionalAuth, ctrl.getFrequentlyBought);

// Auth-optional: personalized degrades gracefully to trending
router.get("/user/:userId",               optionalAuth, ctrl.getPersonalized);
router.get("/recently-viewed/:userId",    optionalAuth, ctrl.getRecentlyViewed);

// Track event (optional auth — anonymous tracking allowed)
router.post(
  "/track",
  optionalAuth,
  [
    body("product_id").isInt({ min: 1 }).withMessage("Valid product_id required"),
    body("action").isIn(["impression","click","add_to_cart","purchase","wishlist","review"])
      .withMessage("Invalid action"),
  ],
  validate,
  ctrl.trackEvent
);

module.exports = router;
