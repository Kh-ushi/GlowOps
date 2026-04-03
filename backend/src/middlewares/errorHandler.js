const response = require('../utils/responseHelper');

function errorHandler(err, req, res, _next) {
  console.error(`[error] ${err.stack || err.message || err}`);

  if (err.code === 'LIMIT_FILE_SIZE') {
    return response.error(res, 'File size exceeds limit', 413, err);
  }

  if (err.code === 'LIMIT_UNEXPECTED_FILE') {
    return response.error(res, 'Unexpected file field', 400, err);
  }

  return response.error(res, 'Internal server error', 500, err);
}

module.exports = errorHandler;
