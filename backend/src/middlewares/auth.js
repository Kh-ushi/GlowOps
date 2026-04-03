const jwt = require('jsonwebtoken');
const config = require('../config');
const response = require('../utils/responseHelper');

function verifyToken(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return response.error(res, 'Authentication required', 401);
  }

  const token = authHeader.slice(7);
  try {
    const payload = jwt.verify(token, config.jwtSecret);
    if (payload.type !== 'access') {
      return response.error(res, 'Invalid token type', 401);
    }
    req.user = { id: payload.sub, email: payload.email, role: payload.role };
    next();
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      return response.error(res, 'Token expired', 401);
    }
    return response.error(res, 'Invalid token', 401);
  }
}

function authorizeRoles(...roles) {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return response.error(res, 'Insufficient permissions', 403);
    }
    next();
  };
}

module.exports = { verifyToken, authorizeRoles };
