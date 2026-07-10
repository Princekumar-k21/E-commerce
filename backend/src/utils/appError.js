/**
 * Custom AppError class to represent operational errors.
 * Operational errors are expected runtime errors (e.g., validation failures, resource not found, unauthorized access).
 */
class AppError extends Error {
  /**
   * @param {string} message - Error message
   * @param {number} statusCode - HTTP status code
   */
  constructor(message, statusCode) {
    super(message);

    this.statusCode = statusCode;
    // Status can be 'fail' (4xx client error) or 'error' (5xx server error)
    this.status = `${statusCode}`.startsWith('4') ? 'fail' : 'error';
    
    // Mark as operational error so we can distinguish it from programmer/system bugs
    this.isOperational = true;

    // Capture stack trace excluding the constructor call itself
    Error.captureStackTrace(this, this.constructor);
  }
}

module.exports = AppError;
