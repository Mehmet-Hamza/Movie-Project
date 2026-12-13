'use strict';

require('dotenv').config();
const path = require('path');

/**
 * All settings are read here. Without a .env file the defaults below are used,
 * so `npm start` works out of the box locally.
 */
const isProduction = process.env.NODE_ENV === 'production';

// This default is public (it's in the code and the README), so anyone could sign
// valid tokens with it. Never allowed in production.
const DEFAULT_JWT_SECRET = 'movie-api-super-secret-key-degistir-beni';

if (isProduction && (!process.env.JWT_SECRET || process.env.JWT_SECRET === DEFAULT_JWT_SECRET)) {
  throw new Error(
    'JWT_SECRET ortam degiskeni ayarlanmamis! Yayinda varsayilan anahtar kullanilamaz. ' +
    'Uzun ve rastgele bir deger verin (ornek: node -e "console.log(require(\'crypto\').randomBytes(48).toString(\'hex\'))").'
  );
}

if (isProduction && (process.env.CORS_ORIGIN || '*').trim() === '*') {
  console.warn('[warn] CORS_ORIGIN is "*" - set it to the frontend URL, e.g. https://your-app.vercel.app');
}

const config = {
  env: process.env.NODE_ENV || 'development',
  port: Number(process.env.PORT) || 4000,

  jwt: {
    secret: process.env.JWT_SECRET || DEFAULT_JWT_SECRET,
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  },

  cors: {
    origin: process.env.CORS_ORIGIN || '*',
  },

  pagination: {
    defaultLimit: Number(process.env.DEFAULT_PAGE_SIZE) || 12,
    maxLimit: Number(process.env.MAX_PAGE_SIZE) || 100,
  },

  // Folder of the JSON file database
  dataDir: path.join(__dirname, '..', 'data'),
};

module.exports = config;
