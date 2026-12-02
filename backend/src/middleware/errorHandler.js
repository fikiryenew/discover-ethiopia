// Catches unknown routes (404) and unhandled errors (500) in one place
const { sendError } = require('../utils/response');

function notFoundHandler(req, res) {
  return sendError(
    res,
    404,
    'NOT_FOUND',
    `Route ${req.method} ${req.originalUrl} does not exist`
  );
}

function errorHandler(err, req, res, next) {
  console.error('Unhandled error:', err);

  const statusCode = err.statusCode || 500;
  const code = err.code || 'SERVER_ERROR';
  const message =
    process.env.NODE_ENV === 'production' && statusCode === 500
      ? 'An unexpected server error occurred'
      : err.message || 'An unexpected server error occurred';

  return sendError(res, statusCode, code, message);
}

module.exports = { notFoundHandler, errorHandler };