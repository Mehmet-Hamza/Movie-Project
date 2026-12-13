'use strict';

const { db } = require('../db');
const asyncHandler = require('../utils/asyncHandler');
const validate = require('../utils/validate');
const ApiError = require('../utils/ApiError');
const { ok, created } = require('../utils/response');
const { hashPassword, verifyPassword, signToken } = require('../utils/security');
const { serializeUser } = require('../services/user.service');

const LANGUAGES = ['tr', 'en'];
const ONBOARDING_PAGES = ['home', 'movies', 'movie', 'watchlist', 'profile'];

/**
 * POST /api/auth/register
 * Creates the user and returns a token right away, so there's no extra login step.
 */
const register = asyncHandler(async (req, res) => {
  const body = validate(req.body, [
    { field: 'username', type: 'string', required: true, min: 3, max: 24 },
    { field: 'email', type: 'email', required: true },
    { field: 'password', type: 'string', required: true, min: 8, max: 72 },
    { field: 'fullName', type: 'string', min: 2, max: 60 },
    { field: 'language', type: 'string', enum: LANGUAGES, default: 'tr' },
  ]);

  const username = body.username.toLowerCase();
  const email = body.email.toLowerCase();

  if (db.users.exists({ username })) {
    throw ApiError.conflict('Bu kullanici adi zaten alinmis.', 'USERNAME_TAKEN');
  }
  if (db.users.exists({ email })) {
    throw ApiError.conflict('Bu e-posta adresi zaten kayitli.', 'EMAIL_TAKEN');
  }

  const user = await db.users.insert({
    username,
    email,
    password: hashPassword(body.password),
    fullName: body.fullName || body.username,
    avatar: `https://api.dicebear.com/9.x/avataaars/svg?seed=${encodeURIComponent(username)}`,
    bio: '',
    role: 'user',
    isActive: true,
    language: body.language,
    // Only new accounts get this, older ones never see the welcome screen or tours
    onboarding: { welcomed: false, pages: [] },
  });

  return created(res, {
    token: signToken(user),
    user: serializeUser(user, { viewer: user }),
  });
});

/**
 * POST /api/auth/login
 * `identifier` can be either the username or the email.
 */
const login = asyncHandler(async (req, res) => {
  const body = validate(req.body, [
    { field: 'identifier', type: 'string', min: 3, max: 80 },
    { field: 'username', type: 'string', min: 3, max: 80 },
    { field: 'email', type: 'string', min: 3, max: 80 },
    { field: 'password', type: 'string', required: true, min: 1 },
  ]);

  const identifier = (body.identifier || body.username || body.email || '').toLowerCase();
  if (!identifier) {
    throw ApiError.validation([{ field: 'identifier', message: 'Kullanici adi veya e-posta gonderin.' }]);
  }

  const user =
    db.users.findOne({ username: identifier }) || db.users.findOne({ email: identifier });

  if (!user || !verifyPassword(body.password, user.password)) {
    throw new ApiError(401, 'Kullanici adi veya sifre hatali.', 'INVALID_CREDENTIALS');
  }
  if (!user.isActive) {
    throw ApiError.forbidden('Hesabiniz devre disi birakilmis.');
  }

  await db.users.updateById(user.id, { lastLoginAt: new Date().toISOString() });

  return ok(res, {
    token: signToken(user),
    user: serializeUser(db.users.findById(user.id), { viewer: user }),
  });
});

/** GET /api/auth/me - the logged in user */
const me = asyncHandler(async (req, res) => {
  const user = db.users.findById(req.user.id);
  return ok(res, serializeUser(user, { viewer: req.user }));
});

/** PATCH /api/auth/me - update own profile */
const updateMe = asyncHandler(async (req, res) => {
  const body = validate(req.body, [
    { field: 'fullName', type: 'string', min: 2, max: 60 },
    { field: 'bio', type: 'string', max: 280 },
    { field: 'avatar', type: 'avatar' },
    { field: 'email', type: 'email' },
    { field: 'language', type: 'string', enum: LANGUAGES },
  ]);

  if (body.email) {
    const email = body.email.toLowerCase();
    const owner = db.users.findOne({ email });
    if (owner && owner.id !== req.user.id) {
      throw ApiError.conflict('Bu e-posta adresi baska bir hesapta kayitli.', 'EMAIL_TAKEN');
    }
    body.email = email;
  }

  const updated = await db.users.updateById(req.user.id, body);
  return ok(res, serializeUser(updated, { viewer: req.user }));
});

/** PATCH /api/auth/me/password - change password */
const changePassword = asyncHandler(async (req, res) => {
  const body = validate(req.body, [
    { field: 'currentPassword', type: 'string', required: true, min: 1 },
    { field: 'newPassword', type: 'string', required: true, min: 8, max: 72 },
  ]);

  const user = db.users.findById(req.user.id);
  if (!verifyPassword(body.currentPassword, user.password)) {
    throw new ApiError(401, 'Mevcut sifreniz hatali.', 'INVALID_CREDENTIALS');
  }

  await db.users.updateById(user.id, { password: hashPassword(body.newPassword) });
  return ok(res, { message: 'Sifreniz guncellendi.' });
});

/**
 * PATCH /api/auth/me/onboarding  { "welcomed": true } or { "page": "movies" }
 * Remembers that the welcome screen / a page tour was shown, so it never shows again.
 */
const updateOnboarding = asyncHandler(async (req, res) => {
  const body = validate(req.body, [
    { field: 'welcomed', type: 'boolean' },
    { field: 'page', type: 'string', enum: ONBOARDING_PAGES },
  ]);

  const user = db.users.findById(req.user.id);
  if (!user.onboarding) return ok(res, { onboarding: null });

  const onboarding = {
    welcomed: user.onboarding.welcomed || body.welcomed === true,
    pages: body.page && !user.onboarding.pages.includes(body.page)
      ? [...user.onboarding.pages, body.page]
      : user.onboarding.pages,
  };

  await db.users.updateById(user.id, { onboarding });
  return ok(res, { onboarding });
});

module.exports = { register, login, me, updateMe, changePassword, updateOnboarding };
