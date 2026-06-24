const bcrypt = require("bcryptjs");
const { pool } = require("../config/db");
const { generateTokens } = require("../utils/jwt");
const { success, error, asyncHandler } = require("../utils/response");
const { sendPasswordResetEmail } = require("../utils/email");
const { generateResetToken, hashToken } = require("../utils/helpers");

// ── Seller Register ────────────────────────────────────────
exports.register = asyncHandler(async (req, res) => {
  const { name, email, phone, password, store_name, gst_number, description } = req.body;

  const [existing] = await pool.execute(
    "SELECT id FROM sellers WHERE email = ?", [email]
  );
  if (existing.length) {
    return error(res, "Email already registered as a seller.", 409);
  }

  const salt = await bcrypt.genSalt(parseInt(process.env.BCRYPT_SALT_ROUNDS) || 12);
  const password_hash = await bcrypt.hash(password, salt);

  const [result] = await pool.execute(
    `INSERT INTO sellers (name, email, phone, password_hash, store_name, gst_number, description)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [name, email, phone || null, password_hash, store_name, gst_number || null, description || null]
  );

  const seller = { id: result.insertId, name, email, store_name };
  const { accessToken, refreshToken } = generateTokens(seller, "seller");

  return success(res, {
    seller: { id: seller.id, name, email, phone, store_name, is_verified: false },
    accessToken,
    refreshToken,
  }, "Seller registered successfully.", 201);
});

// ── Seller Login ───────────────────────────────────────────
exports.login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const [rows] = await pool.execute(
    `SELECT id, name, email, phone, password_hash, store_name, store_logo,
            is_active, is_verified FROM sellers WHERE email = ?`,
    [email]
  );

  if (!rows.length) return error(res, "Invalid email or password.", 401);

  const seller = rows[0];
  if (!seller.is_active) return error(res, "Account deactivated. Contact support.", 403);

  const isMatch = await bcrypt.compare(password, seller.password_hash);
  if (!isMatch) return error(res, "Invalid email or password.", 401);

  const { accessToken, refreshToken } = generateTokens(seller, "seller");

  const { password_hash: _, ...safeSeller } = seller;
  return success(res, { seller: safeSeller, accessToken, refreshToken }, "Seller login successful.");
});

// ── Seller Profile ─────────────────────────────────────────
exports.getProfile = asyncHandler(async (req, res) => {
  const [rows] = await pool.execute(
    `SELECT id, name, email, phone, store_name, store_logo, description,
            gst_number, is_verified, is_active, created_at FROM sellers WHERE id = ?`,
    [req.seller.id]
  );
  return success(res, { seller: rows[0] });
});

exports.updateProfile = asyncHandler(async (req, res) => {
  const { name, phone, store_name, description, gst_number, bank_account } = req.body;
  const store_logo = req.file ? req.file.filename : undefined;

  const fields = [];
  const values = [];

  if (name)         { fields.push("name = ?");          values.push(name); }
  if (phone)        { fields.push("phone = ?");         values.push(phone); }
  if (store_name)   { fields.push("store_name = ?");    values.push(store_name); }
  if (description)  { fields.push("description = ?");   values.push(description); }
  if (gst_number)   { fields.push("gst_number = ?");    values.push(gst_number); }
  if (bank_account) { fields.push("bank_account = ?");  values.push(bank_account); }
  if (store_logo)   { fields.push("store_logo = ?");    values.push(store_logo); }

  if (!fields.length) return error(res, "No fields to update.", 400);

  values.push(req.seller.id);
  await pool.execute(`UPDATE sellers SET ${fields.join(", ")} WHERE id = ?`, values);

  const [rows] = await pool.execute(
    "SELECT id, name, email, phone, store_name, store_logo, description, gst_number, is_verified FROM sellers WHERE id = ?",
    [req.seller.id]
  );
  return success(res, { seller: rows[0] }, "Profile updated.");
});

// ── Seller Forgot/Reset password ──────────────────────────
exports.forgotPassword = asyncHandler(async (req, res) => {
  const { email } = req.body;

  const [rows] = await pool.execute(
    "SELECT id, name, email FROM sellers WHERE email = ? AND is_active = 1", [email]
  );

  if (!rows.length) {
    return success(res, null, "If this email exists, a reset link has been sent.");
  }

  const seller = rows[0];
  const rawToken = generateResetToken();
  const hashedToken = hashToken(rawToken);
  const expires = new Date(Date.now() + 60 * 60 * 1000);

  await pool.execute(
    "UPDATE sellers SET reset_token = ?, reset_expires = ? WHERE id = ?",
    [hashedToken, expires, seller.id]
  );

  await sendPasswordResetEmail(seller.email, seller.name, rawToken, "seller");

  return success(res, {
    ...(process.env.NODE_ENV === "development" && { debug_token: rawToken }),
  }, "If this email exists, a reset link has been sent.");
});

exports.resetPassword = asyncHandler(async (req, res) => {
  const { token, email, password } = req.body;
  const hashedToken = hashToken(token);

  const [rows] = await pool.execute(
    "SELECT id FROM sellers WHERE email = ? AND reset_token = ? AND reset_expires > NOW()",
    [email, hashedToken]
  );
  if (!rows.length) return error(res, "Invalid or expired reset token.", 400);

  const salt = await bcrypt.genSalt(parseInt(process.env.BCRYPT_SALT_ROUNDS) || 12);
  const hash = await bcrypt.hash(password, salt);

  await pool.execute(
    "UPDATE sellers SET password_hash = ?, reset_token = NULL, reset_expires = NULL WHERE id = ?",
    [hash, rows[0].id]
  );

  return success(res, null, "Password reset successfully.");
});
