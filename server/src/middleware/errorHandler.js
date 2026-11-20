// 404 for unknown routes
export const notFound = (req, res, next) => {
  res.status(404);
  next(new Error(`Not found: ${req.method} ${req.originalUrl}`));
};

// Turn common Mongoose errors into the right HTTP status
const mongooseStatus = (err) => {
  if (err.name === "ValidationError" || err.name === "CastError") return 400;
  if (err.code === 11000) return 409; // duplicate key
  return null;
};

// Central error handler: every error answers with the same JSON shape
// eslint-disable-next-line no-unused-vars
export const errorHandler = (err, req, res, next) => {
  if (res.headersSent) return next(err);

  const fromRes = res.statusCode >= 400 ? res.statusCode : null;
  const status = err.status || err.statusCode || mongooseStatus(err) || fromRes || 500;

  res.status(status).json({
    success: false,
    message: err.code === 11000 ? "Duplicate value: this record already exists" : err.message || "Server error",
    ...(process.env.NODE_ENV !== "production" && { stack: err.stack }),
  });
};
