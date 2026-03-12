const logger = require('../utils/logger');

module.exports = function errorHandler(error, _req, res, _next) {
  const statusCode = error.statusCode || 500;
  const message = statusCode === 500 ? 'Internal server error.' : error.message;

  if (statusCode >= 500) {
    logger.error(error.stack || error.message);
  }

  res.status(statusCode).json({
    error: message,
  });
};
