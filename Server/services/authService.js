const User = require('../models/User');
const AppError = require('../utils/AppError');
const { ROLES } = require('../config/constants');
const { signAuthToken, generateCsrfToken } = require('../utils/jwt');

/**
 * Registers a public rider account and issues JWT + CSRF tokens.
 */
async function registerUser({ name, email, phone, password, role }) {
  if (role && role !== ROLES.RIDER) {
    throw new AppError('Public registration is only allowed for rider accounts', 403);
  }

  const existingUser = await User.findOne({
    $or: [{ email }, { phone }],
  });

  if (existingUser) {
    throw new AppError('An account with this email or phone already exists', 409);
  }

  // Enforce ROLES.RIDER server-side regardless of payload
  const user = await User.create({
    name,
    email,
    phone,
    passwordHash: password,
    role: ROLES.RIDER,
  });

  const token = signAuthToken({
    userId: user._id.toString(),
    role: user.role,
  });
  const csrfToken = generateCsrfToken();

  return {
    user: user.toJSON(),
    token,
    csrfToken,
  };
}

/**
 * Verifies user credentials, rejects suspended accounts, and issues JWT + CSRF tokens.
 */
async function loginUser({ email, password }) {
  const user = await User.findOne({ email }).select('+passwordHash');

  const isPasswordValid = user ? await user.comparePassword(password) : false;
  if (!user || !isPasswordValid) {
    throw new AppError('Invalid email or password', 401);
  }

  if (!user.isActive) {
    throw new AppError('Your account has been suspended', 403);
  }

  const token = signAuthToken({
    userId: user._id.toString(),
    role: user.role,
  });
  const csrfToken = generateCsrfToken();

  return {
    user: user.toJSON(),
    token,
    csrfToken,
  };
}

module.exports = {
  registerUser,
  loginUser,
};
