const router = require("express").Router();
const ctrl   = require("../controllers/orderController");
const { protect, protectSeller } = require("../middleware/auth");
const { validate, orderRules } = require("../middleware/validate");
const { body } = require("express-validator");

// ── Buyer orders ──────────────────────────────────────────
router.post("/",        protect, orderRules, validate, ctrl.placeOrder);
router.get("/my",       protect,             ctrl.getMyOrders);
router.get("/my/:id",   protect,             ctrl.getOrder);
router.patch("/my/:id/cancel", protect,      ctrl.cancelOrder);

// ── Seller orders ─────────────────────────────────────────
router.get(
  "/seller",
  protectSeller,
  ctrl.getSellerOrders
);

router.patch(
  "/seller/:orderId/status",
  protectSeller,
  [body("status")
    .isIn(["shipped","delivered","cancelled","returned"])
    .withMessage("Invalid status")],
  validate,
  ctrl.updateOrderItemStatus
);

module.exports = router;
