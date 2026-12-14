const crypto = require('node:crypto');
const jwt = require('jsonwebtoken');
const AppError = require('./AppError');

const ONE_DAY_MS = 24 * 60 * 60 * 1000;

function getJwtSecret() {
  const secret = process.env.JWT_SECRET ? process.env.JWT_SECRET.trim() : '';
  if (!secret) {
    throw new AppError('JWT_SECRET is not configured in environment variables', 500);
  }
  return secret;
}

function signAuthToken(payload) {
  return jwt.sign(payload, getJwtSecret(), {
    expiresIn: process.env.JWT_EXPIRES_IN || '1d',
  });
}

function verifyAuthToken(token) {
  return jwt.verify(token, getJwtSecret());
}

function generateCsrfToken() {
  return crypto.randomBytes(32).toString('hex');
}

function getAuthCookieOptions() {
  const isProd = process.env.NODE_ENV === 'production';
  return {
    httpOnly: true,
    secure: isProd,
    sameSite: isProd ? 'none' : 'lax',
    path: '/',
    maxAge: ONE_DAY_MS,
  };
}

function getCsrfCookieOptions() {
  const isProd = process.env.NODE_ENV === 'production';
  return {
    httpOnly: false,
    secure: isProd,
    sameSite: isProd ? 'none' : 'lax',
    path: '/',
    maxAge: ONE_DAY_MS,
  };
}

module.exports = {
  signAuthToken,
  verifyAuthToken,
  generateCsrfToken,
  getAuthCookieOptions,
  getCsrfCookieOptions,
};
