const router = require("express").Router();
const ctrl   = require("../controllers/productController");
const { protect, protectSeller, optionalAuth } = require("../middleware/auth");
const { uploadProduct } = require("../config/multer");
const {
  validate,
  productRules,
  productUpdateRules,
  reviewRules,
} = require("../middleware/validate");

// ── Public / optional-auth ────────────────────────────────

// Categories
router.get("/categories", ctrl.getCategories);

// List & search products
router.get("/", optionalAuth, ctrl.listProducts);

// Single product (also tracks recently-viewed if user authed)
router.get("/:id", optionalAuth, ctrl.getProduct);

// Reviews
router.get("/:id/reviews", ctrl.getReviews);
router.post("/:id/reviews", protect, reviewRules, validate, ctrl.addReview);

// ── Seller protected ──────────────────────────────────────

// Seller's own product list
router.get(
  "/seller/mine",
  protectSeller,
  ctrl.getSellerProducts
);

// Create product (up to 6 images)
router.post(
  "/",
  protectSeller,
  uploadProduct.array("images", 6),
  productRules,
  validate,
  ctrl.createProduct
);

// Update product
router.put(
  "/:id",
  protectSeller,
  uploadProduct.array("images", 6),
  productUpdateRules,
  validate,
  ctrl.updateProduct
);

// Delete product
router.delete("/:id", protectSeller, ctrl.deleteProduct);

// Delete a specific image from a product
router.delete("/:productId/images/:imageId", protectSeller, ctrl.deleteProductImage);

module.exports = router;
