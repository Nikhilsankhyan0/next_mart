const router = require("express").Router();
const ctrl   = require("../controllers/sellerAuthController");
const { protectSeller } = require("../middleware/auth");
const { uploadAvatar } = require("../config/multer");
const {
  validate,
  sellerRegisterRules,
  loginRules,
  forgotPasswordRules,
  resetPasswordRules,
} = require("../middleware/validate");

// ── Public ────────────────────────────────────────────────
// NOTE: rate limiters removed from these routes — unlimited login/register/reset attempts
router.post("/register",        sellerRegisterRules,  validate, ctrl.register);
router.post("/login",           loginRules,           validate, ctrl.login);
router.post("/forgot-password", forgotPasswordRules,  validate, ctrl.forgotPassword);
router.post("/reset-password",  resetPasswordRules,   validate, ctrl.resetPassword);

// ── Protected ─────────────────────────────────────────────
router.use(protectSeller);

router.get("/me",  ctrl.getProfile);
router.put("/me",  uploadAvatar.single("store_logo"), ctrl.updateProfile);

module.exports = router;