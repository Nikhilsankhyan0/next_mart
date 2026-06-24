const router = require("express").Router();
const ctrl   = require("../controllers/cartController");
const { protect } = require("../middleware/auth");
const { validate, cartRules } = require("../middleware/validate");
const { body } = require("express-validator");

// All cart routes require auth
router.use(protect);

// Cart
router.get("/",                          ctrl.getCart);
router.post("/",        cartRules, validate, ctrl.addToCart);
router.put("/:product_id",
  [body("quantity").isInt({ min: 0, max: 50 }).withMessage("Quantity must be 0–50")],
  validate,
  ctrl.updateCartItem
);
router.delete("/:product_id",            ctrl.removeFromCart);
router.delete("/",                       ctrl.clearCart);

// Wishlist
router.get("/wishlist",                  ctrl.getWishlist);
router.post("/wishlist",
  [body("product_id").isInt({ min: 1 }).withMessage("Valid product ID required")],
  validate,
  ctrl.toggleWishlist
);

module.exports = router;
