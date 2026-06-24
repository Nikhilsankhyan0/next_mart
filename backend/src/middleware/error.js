const { error } = require("../utils/response");

const errorHandler = (err, req, res, next) => {
  let code=err.statusCode||500, msg=err.message||"Internal Server Error";
  if (err.code==="ER_DUP_ENTRY")           { code=409; msg="Duplicate entry. Already exists."; }
  if (err.code==="ER_NO_REFERENCED_ROW_2") { code=400; msg="Referenced record not found."; }
  if (err.code==="ECONNREFUSED")           { code=503; msg="Database unavailable."; }
  if (err.name==="JsonWebTokenError")      { code=401; msg="Invalid token."; }
  if (err.name==="TokenExpiredError")      { code=401; msg="Token expired. Please login again."; }
  if (err.code==="LIMIT_FILE_SIZE")        { code=400; msg="File too large. Max 5MB."; }
  if (process.env.NODE_ENV==="development") console.error("❌",err.message);
  return error(res, msg, code, err.errors||null);
};

const notFound = (req, res) =>
  error(res, `Route ${req.method} ${req.originalUrl} not found.`, 404);

module.exports = { errorHandler, notFound };
