const success = (res, data={}, message="Success", code=200) =>
  res.status(code).json({ success:true, message, data });

const error = (res, message="Error", code=500, errors=null) =>
  res.status(code).json({ success:false, message, ...(errors&&{errors}) });

const paginated = (res, data, total, page, limit, message="Success") =>
  res.status(200).json({ success:true, message, data,
    pagination:{ total, page:parseInt(page), limit:parseInt(limit),
      totalPages: Math.ceil(total/limit),
      hasNext: page*limit < total, hasPrev: page>1 } });

class ApiError extends Error {
  constructor(message, statusCode=500, errors=null) {
    super(message); this.statusCode=statusCode; this.errors=errors; this.isOperational=true;
  }
}

const asyncHandler = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);

module.exports = { success, error, paginated, ApiError, asyncHandler };
