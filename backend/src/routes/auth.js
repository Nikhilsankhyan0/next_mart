const router = require("express").Router();
const ctrl   = require("../controllers/authController");
const { protect }  = require("../middleware/auth");
const { uploadAvatar } = require("../config/multer");
const {
  validate,
  userRegisterRules,
  loginRules,
  forgotPasswordRules,
  resetPasswordRules,
  addressRules,
} = require("../middleware/validate");
// ── Public ────────────────────────────────────────────────
// NOTE: rate limiters removed from these routes — unlimited login/register/reset attempts
router.post("/register",        userRegisterRules, validate, ctrl.register);
router.post("/login",           loginRules,        validate, ctrl.login);
router.post("/forgot-password", forgotPasswordRules, validate, ctrl.forgotPassword);
router.post("/reset-password",  resetPasswordRules, validate,              ctrl.resetPassword);
// ── Protected ─────────────────────────────────────────────
router.use(protect);
router.get("/me",         ctrl.getProfile);
router.put("/me",         uploadAvatar.single("avatar"), ctrl.updateProfile);
router.put("/me/password", ctrl.changePassword);
// Addresses
router.get("/addresses",       ctrl.getAddresses);
router.post("/addresses",      addressRules, validate, ctrl.addAddress);
router.delete("/addresses/:id", ctrl.deleteAddress);
module.exports = router;