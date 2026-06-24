const { validationResult, body, param } = require("express-validator");
const { error } = require("../utils/response");

const validate = (req, res, next) => {
  const errs = validationResult(req);
  if (!errs.isEmpty()) {
    const formatted = errs.array().map(e => ({ field: e.path, message: e.msg }));
    return error(res, "Validation failed.", 422, formatted);
  }
  next();
};

const userRegisterRules = [
  body("name").trim().isLength({min:2,max:120}).withMessage("Name must be 2-120 chars"),
  body("email").isEmail().normalizeEmail().withMessage("Valid email required"),
  body("phone").optional().isMobilePhone().withMessage("Valid phone required"),
  body("password").isLength({min:6}).withMessage("Password must be at least 6 chars"),
];

const loginRules = [
  body("email").isEmail().normalizeEmail().withMessage("Valid email required"),
  body("password").notEmpty().withMessage("Password is required"),
];

const sellerRegisterRules = [
  body("name").trim().isLength({min:2,max:120}).withMessage("Name required"),
  body("email").isEmail().normalizeEmail().withMessage("Valid email required"),
  body("password").isLength({min:6}).withMessage("Password min 6 chars"),
  body("store_name").trim().isLength({min:2,max:200}).withMessage("Store name required"),
];

const forgotPasswordRules = [
  body("email").isEmail().normalizeEmail().withMessage("Valid email required"),
];

const resetPasswordRules = [
  body("token").notEmpty().withMessage("Reset token required"),
  body("email").isEmail().normalizeEmail().withMessage("Valid email required"),
  body("password").isLength({min:6}).withMessage("New password min 6 chars"),
];

const productRules = [
  body("name").trim().isLength({min:2,max:300}).withMessage("Product name required"),
  body("category_id").isInt({min:1}).withMessage("Valid category ID required"),
  body("price").isFloat({min:0}).withMessage("Valid price required"),
  body("original_price").isFloat({min:0}).withMessage("Valid original price required"),
  body("stock").isInt({min:0}).withMessage("Stock must be non-negative"),
];

const productUpdateRules = [
  body("name").optional().trim().isLength({min:2,max:300}).withMessage("Name too short"),
  body("price").optional().isFloat({min:0}).withMessage("Valid price required"),
  body("stock").optional().isInt({min:0}).withMessage("Stock must be non-negative"),
];

const cartRules = [
  body("product_id").isInt({min:1}).withMessage("Valid product ID required"),
  body("quantity").isInt({min:1,max:50}).withMessage("Quantity must be 1-50"),
];

const orderRules = [
  body("payment_method").optional().isIn(["COD","UPI","CARD","NETBANKING","WALLET"])
    .withMessage("Invalid payment method"),
];

const addressRules = [
  body("name").trim().isLength({min:2}).withMessage("Name required"),
  body("phone").isMobilePhone().withMessage("Valid phone required"),
  body("street").trim().isLength({min:5}).withMessage("Street address required"),
  body("city").trim().isLength({min:2}).withMessage("City required"),
  body("state").trim().isLength({min:2}).withMessage("State required"),
  body("pincode").matches(/^\d{6}$/).withMessage("Valid 6-digit pincode required"),
];

const reviewRules = [
  param("id").isInt({min:1}).withMessage("Valid product ID required"),
  body("rating").isInt({min:1,max:5}).withMessage("Rating must be 1-5"),
];

module.exports = {
  validate, userRegisterRules, loginRules, sellerRegisterRules,
  forgotPasswordRules, resetPasswordRules, productRules, productUpdateRules,
  cartRules, orderRules, addressRules, reviewRules,
};
