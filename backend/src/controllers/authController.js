const { findUserByEmail, createUser, verifyPassword, createAccessToken } = require('../services/authService');
const response = require('../utils/responseHelper');

async function register(req, res, next) {
  try {
    const { email, password, name } = req.body;

    if (!email || !password || !name) {
      return response.error(res, 'Email, password, and name are required', 400);
    }

    if (password.length < 6) {
      return response.error(res, 'Password must be at least 6 characters', 400);
    }

    const existing = await findUserByEmail(email);
    if (existing) {
      return response.error(res, 'Email already registered', 409);
    }

    const user = await createUser({ email, password, name, role: 'viewer' });
    const token = createAccessToken(user.id, user.email, user.role);

    return response.success(res, { user, token }, 201);
  } catch (err) {
    next(err);
  }
}

async function login(req, res, next) {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return response.error(res, 'Email and password are required', 400);
    }

    const user = await findUserByEmail(email);
    if (!user) {
      return response.error(res, 'Invalid credentials', 401);
    }

    if (!verifyPassword(password, user.passwordHash)) {
      return response.error(res, 'Invalid credentials', 401);
    }

    const token = createAccessToken(user._id.toString(), user.email, user.role);

    return response.success(res, {
      user: { id: user._id.toString(), email: user.email, name: user.name, role: user.role },
      token,
    });
  } catch (err) {
    next(err);
  }
}

async function getMe(req, res, next) {
  try {
    const user = await findUserByEmail(req.user.email);
    if (!user) {
      return response.error(res, 'User not found', 404);
    }
    return response.success(res, {
      user: { id: user._id.toString(), email: user.email, name: user.name, role: user.role },
    });
  } catch (err) {
    next(err);
  }
}

module.exports = { register, login, getMe };
