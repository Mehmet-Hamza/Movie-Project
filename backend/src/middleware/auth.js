'use strict';

const { db } = require('../db');
const ApiError = require('../utils/ApiError');
const { verifyToken } = require('../utils/security');
const { omit } = require('../utils/helpers');

/** Pull the token out of `Authorization: Bearer <token>`. */
function extractToken(req) {
  const header = req.headers.authorization || '';
  if (header.startsWith('Bearer ')) return header.slice(7).trim();
  // ?token=... is accepted for quick testing in the browser.
  // Disabled in production: URLs end up in logs and browser history.
  if (req.query.token && process.env.NODE_ENV !== 'production') return String(req.query.token);
  return null;
}

/**
 * Sets req.user when a valid token is present, otherwise just continues.
 * Lets public endpoints add per-user fields like isLiked.
 */
function optionalAuth(req, res, next) {
  const token = extractToken(req);
  if (!token) return next();

  const payload = verifyToken(token);
  if (!payload) return next();

  const user = db.users.findById(payload.sub);
  if (user) req.user = omit(user, ['password']);
  return next();
}

/** Token required, 401 without one. */
function requireAuth(req, res, next) {
  const token = extractToken(req);
  if (!token) return next(ApiError.unauthorized('Token gonderilmedi. Authorization: Bearer <token>'));

  const payload = verifyToken(token);
  if (!payload) return next(ApiError.unauthorized('Token gecersiz veya suresi dolmus.'));

  const user = db.users.findById(payload.sub);
  if (!user) return next(ApiError.unauthorized('Token sahibi kullanici bulunamadi.'));

  req.user = omit(user, ['password']);
  return next();
}

/** requireRole('admin') */
function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user) return next(ApiError.unauthorized());
    if (!roles.includes(req.user.role)) {
      return next(ApiError.forbidden(`Bu islem icin gerekli rol: ${roles.join(' veya ')}`));
    }
    return next();
  };
}

/**
 * Owner or admin only, e.g. users can delete their own comments, admins can delete any.
 */
function requireOwnerOrAdmin(getOwnerId) {
  return (req, res, next) => {
    if (!req.user) return next(ApiError.unauthorized());
    if (req.user.role === 'admin') return next();

    const ownerId = getOwnerId(req);
    if (ownerId && ownerId === req.user.id) return next();
    return next(ApiError.forbidden('Sadece kendi kaydiniz uzerinde islem yapabilirsiniz.'));
  };
}

module.exports = { optionalAuth, requireAuth, requireRole, requireOwnerOrAdmin };
