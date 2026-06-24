const crypto = require("crypto");

const slugify = (str) =>
  str.toLowerCase().trim().replace(/[^\w\s-]/g,"").replace(/[\s_-]+/g,"-").replace(/^-+|-+$/g,"");

const generateOrderNumber = () =>
  `ORD-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).substring(2,6).toUpperCase()}`;

const generateResetToken  = () => crypto.randomBytes(32).toString("hex");
const hashToken           = (t) => crypto.createHash("sha256").update(t).digest("hex");

const parsePagination = (q) => {
  const page   = Math.max(1, parseInt(q.page)||1);
  const limit  = Math.min(100, Math.max(1, parseInt(q.limit)||20));
  const offset = (page-1)*limit;
  return { page, limit, offset };
};

module.exports = { slugify, generateOrderNumber, generateResetToken, hashToken, parsePagination };
