const { verifyToken } = require("../utils/jwt");
const { error }       = require("../utils/response");
const { pool }        = require("../config/db");

const getToken = (req) => {
  const h = req.headers.authorization;
  return h && h.startsWith("Bearer ") ? h.slice(7) : null;
};

const protect = async (req, res, next) => {
  const token = getToken(req);
  if (!token) return error(res, "Access denied. No token provided.", 401);
  try {
    const dec = verifyToken(token, process.env.JWT_SECRET);
    if (!["user","admin"].includes(dec.role)) return error(res,"Invalid token type.",401);
    const [rows] = await pool.execute(
      "SELECT id,name,email,phone,avatar,role,is_active FROM users WHERE id=?", [dec.id]);
    if (!rows.length || !rows[0].is_active) return error(res,"User not found.",401);
    req.user = rows[0]; next();
  } catch(e) {
    return error(res, e.name==="TokenExpiredError" ? "Token expired." : "Invalid token.", 401);
  }
};

const protectSeller = async (req, res, next) => {
  const token = getToken(req);
  if (!token) return error(res,"Access denied. No token provided.",401);
  try {
    const dec = verifyToken(token, process.env.JWT_SECRET);
    if (dec.role !== "seller") return error(res,"Seller token required.",403);
    const [rows] = await pool.execute(
      "SELECT id,name,email,phone,store_name,store_logo,is_active,is_verified FROM sellers WHERE id=?", [dec.id]);
    if (!rows.length || !rows[0].is_active) return error(res,"Seller not found.",401);
    req.seller = rows[0]; next();
  } catch(e) {
    return error(res, e.name==="TokenExpiredError" ? "Token expired." : "Invalid token.", 401);
  }
};

const optionalAuth = async (req, res, next) => {
  const token = getToken(req);
  if (!token) return next();
  try {
    const dec = verifyToken(token, process.env.JWT_SECRET);
    const [rows] = await pool.execute(
      "SELECT id,name,email FROM users WHERE id=? AND is_active=1", [dec.id]);
    if (rows.length) req.user = rows[0];
  } catch(_) {}
  next();
};

const adminOnly = (req, res, next) =>
  (!req.user || req.user.role!=="admin") ? error(res,"Admin access required.",403) : next();

module.exports = { protect, protectSeller, optionalAuth, adminOnly };
