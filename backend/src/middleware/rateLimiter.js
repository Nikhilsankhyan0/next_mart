const { error } = require("../utils/response");
const store = new Map();

const rateLimiter = (windowMs, max, message) => (req, res, next) => {
  const key = req.ip || "unknown";
  const now = Date.now();
  const entry = store.get(key);
  if (!entry || now > entry.resetAt) {
    store.set(key, { count:1, resetAt: now+windowMs });
    return next();
  }
  if (entry.count >= max) {
    const retry = Math.ceil((entry.resetAt-now)/1000);
    res.setHeader("Retry-After", retry);
    return error(res, message||`Too many requests. Try again in ${retry}s.`, 429);
  }
  entry.count++;
  next();
};

const generalLimiter = rateLimiter(15*60*1000, 200, "Too many requests.");
const authLimiter    = rateLimiter(15*60*1000, 20,  "Too many login attempts. Wait 15 minutes.");
const resetLimiter   = rateLimiter(60*60*1000, 5,   "Too many reset attempts. Wait 1 hour.");

setInterval(() => { const now=Date.now(); for(const [k,v] of store) if(now>v.resetAt) store.delete(k); }, 10*60*1000);

module.exports = { generalLimiter, authLimiter, resetLimiter };
