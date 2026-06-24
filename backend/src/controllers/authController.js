const bcrypt = require("bcryptjs");
const { pool } = require("../config/db");
const { generateTokens } = require("../utils/jwt");
const { success, error, asyncHandler } = require("../utils/response");
const { sendPasswordResetEmail } = require("../utils/email");
const { generateResetToken, hashToken } = require("../utils/helpers");

// ── Register ───────────────────────────────────────────────
exports.register = asyncHandler(async (req, res) => {
  const { name, email, phone, password } = req.body;

  const [existing] = await pool.execute(
    "SELECT id FROM users WHERE email = ?", [email]
  );
  if (existing.length) {
    return error(res, "Email already registered.", 409);
  }

  const salt = await bcrypt.genSalt(parseInt(process.env.BCRYPT_SALT_ROUNDS) || 12);
  const password_hash = await bcrypt.hash(password, salt);

  const [result] = await pool.execute(
    "INSERT INTO users (name, email, phone, password_hash) VALUES (?, ?, ?, ?)",
    [name, email, phone || null, password_hash]
  );

  const user = { id: result.insertId, name, email };
  const { accessToken, refreshToken } = generateTokens(user, "user");

  return success(res, {
    user: { id: user.id, name, email, phone: phone || null, role: "user" },
    accessToken,
    refreshToken,
  }, "Registration successful.", 201);
});

// ── Login ──────────────────────────────────────────────────
exports.login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const [rows] = await pool.execute(
    "SELECT id, name, email, phone, password_hash, avatar, role, is_active FROM users WHERE email = ?",
    [email]
  );

  if (!rows.length) {
    return error(res, "Invalid email or password.", 401);
  }

  const user = rows[0];
  if (!user.is_active) {
    return error(res, "Account has been deactivated.", 403);
  }

  const isMatch = await bcrypt.compare(password, user.password_hash);
  if (!isMatch) {
    return error(res, "Invalid email or password.", 401);
  }

  const { accessToken, refreshToken } = generateTokens(user, user.role || "user");

  const { password_hash: _, ...safeUser } = user;
  return success(res, { user: safeUser, accessToken, refreshToken }, "Login successful.");
});

// ── Get profile ────────────────────────────────────────────
exports.getProfile = asyncHandler(async (req, res) => {
  const [rows] = await pool.execute(
    "SELECT id, name, email, phone, avatar, role, created_at FROM users WHERE id = ?",
    [req.user.id]
  );
  return success(res, { user: rows[0] });
});

// ── Update profile ─────────────────────────────────────────
exports.updateProfile = asyncHandler(async (req, res) => {
  const { name, phone } = req.body;
  const avatar = req.file ? req.file.filename : undefined;

  const fields = [];
  const values = [];

  if (name)   { fields.push("name = ?");   values.push(name); }
  if (phone)  { fields.push("phone = ?");  values.push(phone); }
  if (avatar) { fields.push("avatar = ?"); values.push(avatar); }

  if (!fields.length) return error(res, "No fields to update.", 400);

  values.push(req.user.id);
  await pool.execute(`UPDATE users SET ${fields.join(", ")} WHERE id = ?`, values);

  const [rows] = await pool.execute(
    "SELECT id, name, email, phone, avatar, role FROM users WHERE id = ?",
    [req.user.id]
  );
  return success(res, { user: rows[0] }, "Profile updated.");
});

// ── Change password ────────────────────────────────────────
exports.changePassword = asyncHandler(async (req, res) => {
  const { current_password, new_password } = req.body;

  const [rows] = await pool.execute(
    "SELECT password_hash FROM users WHERE id = ?", [req.user.id]
  );
  const isMatch = await bcrypt.compare(current_password, rows[0].password_hash);
  if (!isMatch) return error(res, "Current password is incorrect.", 400);

  const salt = await bcrypt.genSalt(parseInt(process.env.BCRYPT_SALT_ROUNDS) || 12);
  const hash = await bcrypt.hash(new_password, salt);
  await pool.execute("UPDATE users SET password_hash = ? WHERE id = ?", [hash, req.user.id]);

  return success(res, null, "Password changed successfully.");
});

// ── Forgot password ────────────────────────────────────────
exports.forgotPassword = asyncHandler(async (req, res) => {
  const { email } = req.body;

  const [rows] = await pool.execute(
    "SELECT id, name, email FROM users WHERE email = ? AND is_active = 1", [email]
  );

  // Always return success to prevent email enumeration
  if (!rows.length) {
    return success(res, null, "If this email exists, a reset link has been sent.");
  }

  const user = rows[0];
  const rawToken = generateResetToken();
  const hashedToken = hashToken(rawToken);
  const expires = new Date(Date.now() + 60 * 60 * 1000); // 1 hour

  await pool.execute(
    "UPDATE users SET reset_token = ?, reset_expires = ? WHERE id = ?",
    [hashedToken, expires, user.id]
  );

  await sendPasswordResetEmail(user.email, user.name, rawToken, "user");

  return success(res, {
    // Only returned in dev mode for testing
    ...(process.env.NODE_ENV === "development" && { debug_token: rawToken }),
  }, "If this email exists, a reset link has been sent.");
});

// ── Reset password ─────────────────────────────────────────
exports.resetPassword = asyncHandler(async (req, res) => {
  const { token, email, password } = req.body;

  const hashedToken = hashToken(token);
  const [rows] = await pool.execute(
    "SELECT id, name FROM users WHERE email = ? AND reset_token = ? AND reset_expires > NOW()",
    [email, hashedToken]
  );

  if (!rows.length) {
    return error(res, "Invalid or expired reset token.", 400);
  }

  const salt = await bcrypt.genSalt(parseInt(process.env.BCRYPT_SALT_ROUNDS) || 12);
  const hash = await bcrypt.hash(password, salt);

  await pool.execute(
    "UPDATE users SET password_hash = ?, reset_token = NULL, reset_expires = NULL WHERE id = ?",
    [hash, rows[0].id]
  );

  return success(res, null, "Password reset successfully. Please login.");
});

// ── Manage addresses ───────────────────────────────────────
exports.getAddresses = asyncHandler(async (req, res) => {
  const [rows] = await pool.execute(
    "SELECT * FROM addresses WHERE user_id = ? ORDER BY is_default DESC, created_at DESC",
    [req.user.id]
  );
  return success(res, { addresses: rows });
});

exports.addAddress = asyncHandler(async (req, res) => {
  const { label, name, phone, street, city, state, pincode, is_default } = req.body;

  if (is_default) {
    await pool.execute("UPDATE addresses SET is_default = 0 WHERE user_id = ?", [req.user.id]);
  }

  const [result] = await pool.execute(
    "INSERT INTO addresses (user_id, label, name, phone, street, city, state, pincode, is_default) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)",
    [req.user.id, label || "Home", name, phone, street, city, state, pincode, is_default ? 1 : 0]
  );

  const [rows] = await pool.execute("SELECT * FROM addresses WHERE id = ?", [result.insertId]);
  return success(res, { address: rows[0] }, "Address added.", 201);
});

exports.deleteAddress = asyncHandler(async (req, res) => {
  const [result] = await pool.execute(
    "DELETE FROM addresses WHERE id = ? AND user_id = ?",
    [req.params.id, req.user.id]
  );
  if (!result.affectedRows) return error(res, "Address not found.", 404);
  return success(res, null, "Address deleted.");
});
