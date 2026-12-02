// Helper functions to keep every API response consistent across the entire backend

function sendSuccess(res, data, statusCode = 200, meta = null) {
  const payload = {
    success: true,
    data
  };

  if (meta) {
    payload.meta = meta;
  }

  return res.status(statusCode).json(payload);
}

function sendError(res, statusCode = 500, code = 'SERVER_ERROR', message = 'Something went wrong', details = null) {
  const payload = {
    success: false,
    error: {
      code,
      message
    }
  };

  if (details) {
    payload.error.details = details;
  }

  return res.status(statusCode).json(payload);
}

module.exports = { sendSuccess, sendError };