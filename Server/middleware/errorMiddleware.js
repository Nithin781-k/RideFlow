/**
 * Handles requests to undefined API routes.
 */
function notFound(req, res, next) {
  const error = new Error(`Route not found: ${req.originalUrl}`);
  res.status(404);
  next(error);
}

/**
 * Centralized Express error handler returning structured JSON without leaking stack traces in production.
 */
function errorHandler(err, req, res, _next) {
  const statusCode =
    err.statusCode || (res.statusCode >= 400 ? res.statusCode : 500);

  res.status(statusCode).json({
    success: false,
    message: err.message || 'Internal server error',
    ...(err.details && { details: err.details }),
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
  });
}

module.exports = {
  notFound,
  errorHandler,
};
