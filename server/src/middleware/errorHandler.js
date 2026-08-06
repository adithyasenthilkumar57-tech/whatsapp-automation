const logger = require('../utils/logger');
const response = require('../utils/apiResponse');

/**
 * Global error handling middleware.
 * Must be registered as the last middleware in Express.
 */
function errorHandler(err, req, res, _next) {
  // Log the full error
  logger.error(`${err.message}`, {
    stack: err.stack,
    url: req.originalUrl,
    method: req.method,
    ip: req.ip,
  });

  // Prisma known error handling
  if (err.code === 'P2002') {
    const field = err.meta?.target?.[0] || 'field';
    return response.conflict(res, `A record with this ${field} already exists`);
  }

  if (err.code === 'P2025') {
    return response.notFound(res, 'Record not found');
  }

  // Multer file upload errors
  if (err.code === 'LIMIT_FILE_SIZE') {
    return response.badRequest(res, 'File size exceeds the maximum allowed size');
  }

  if (err.code === 'LIMIT_UNEXPECTED_FILE') {
    return response.badRequest(res, 'Unexpected file field');
  }

  // JWT errors
  if (err.name === 'JsonWebTokenError') {
    return response.unauthorized(res, 'Invalid token');
  }

  if (err.name === 'TokenExpiredError') {
    return response.unauthorized(res, 'Token has expired');
  }

  // Joi validation errors
  if (err.isJoi) {
    const errors = err.details.map((d) => ({
      field: d.path.join('.'),
      message: d.message,
    }));
    return response.badRequest(res, 'Validation failed', errors);
  }

  // Default error response
  const statusCode = err.statusCode || 500;
  const message =
    process.env.NODE_ENV === 'production'
      ? 'An unexpected error occurred'
      : err.message || 'Internal server error';

  return response.error(res, message, statusCode);
}

module.exports = errorHandler;
