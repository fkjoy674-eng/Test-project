/**
 * Error Handling Middleware
 * 
 * Purpose: Centralized error handling for all routes
 * 
 * This middleware:
 * - Catches all errors thrown in route handlers
 * - Formats error responses consistently
 * - Logs errors for debugging
 * - Sends appropriate HTTP status codes
 */

const { ERROR_CODES, HTTP_STATUS } = require('../config/constants');

/**
 * Global error handler middleware
 * 
 * Must be defined LAST in middleware stack
 * 
 * @param {Error} err - Error object
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next middleware function
 */
const errorHandler = (err, req, res, next) => {
  // Log error details
  console.error('[ERROR]', {
    message: err.message,
    stack: err.stack,
    path: req.path,
    method: req.method,
    timestamp: new Date().toISOString(),
  });
  
  // Check if error has custom error code
  if (err.errorCode) {
    return res.status(err.status || 500).json({
      success: false,
      error: err.errorCode,
    });
  }
  
  // Handle validation errors
  if (err.isJoi) {
    return res.status(HTTP_STATUS.UNPROCESSABLE_ENTITY).json({
      success: false,
      error: ERROR_CODES.VALIDATION_ERROR,
      details: err.details.map(d => ({
        field: d.path.join('.'),
        message: d.message,
      })),
    });
  }
  
  // Handle database errors
  if (err.code && err.code.startsWith('23')) {
    // PostgreSQL integrity constraint errors
    return res.status(HTTP_STATUS.CONFLICT).json({
      success: false,
      error: ERROR_CODES.USER_EXISTS,
    });
  }
  
  // Default: Internal server error
  return res.status(HTTP_STATUS.INTERNAL_ERROR).json({
    success: false,
    error: ERROR_CODES.INTERNAL_ERROR,
  });
};

/**
 * Custom error class for API errors
 * 
 * Usage: throw new ApiError(ERROR_CODES.USER_NOT_FOUND, 404);
 */
class ApiError extends Error {
  constructor(errorCode, status = 500) {
    super(errorCode.message);
    this.errorCode = errorCode;
    this.status = status;
    this.name = 'ApiError';
  }
}

module.exports = {
  errorHandler,
  ApiError,
};
