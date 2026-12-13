'use strict';

const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const config = require('../config');

/** bcrypt hash, plain passwords are never stored. */
function hashPassword(plain) {
  return bcrypt.hashSync(plain, 10);
}

/** Compare a password against the stored hash. */
function verifyPassword(plain, hash) {
  return bcrypt.compareSync(plain, hash);
}

/** Sign a JWT for the user. The frontend sends it as `Authorization: Bearer ...`. */
function signToken(user) {
  return jwt.sign(
    { sub: user.id, username: user.username, role: user.role },
    config.jwt.secret,
    { expiresIn: config.jwt.expiresIn }
  );
}

/** Verify a token, null if invalid or expired. */
function verifyToken(token) {
  try {
    return jwt.verify(token, config.jwt.secret);
  } catch {
    return null;
  }
}

module.exports = { hashPassword, verifyPassword, signToken, verifyToken };
