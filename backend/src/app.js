'use strict';

const path = require('path');
const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const swaggerUi = require('swagger-ui-express');

const config = require('./config');
const { loadAll } = require('./db');
const routes = require('./routes');
const { notFound, errorHandler } = require('./middleware/errorHandler');
const openapi = require('./docs/openapi');

function createApp() {
  // Load every JSON file into memory
  loadAll();

  const app = express();

  // --- Core middleware ---------------------------------------------------
  app.disable('x-powered-by');

  // Render/Railway put a proxy in front of the app. Without this, req.ip is the
  // proxy's address for everyone and the rate limiter would block all users at once.
  app.set('trust proxy', 1);

  // The frontend runs on a different origin, so CORS is required.
  // Defaults to * (any origin); set CORS_ORIGIN to the frontend URL in production.
  const allowedOrigins = config.cors.origin === '*' ? '*' : config.cors.origin.split(',').map((o) => o.trim());
  app.use(
    cors({
      origin: allowedOrigins,
      methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization'],
    })
  );

  app.use(express.json({ limit: '1mb' }));
  app.use(express.urlencoded({ extended: true }));

  if (config.env !== 'test') app.use(morgan('dev'));

  // Basic hardening headers (what helmet would set for a JSON API)
  app.use((req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Frame-Options', 'DENY');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin');
    if (config.env === 'production') {
      res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
    }
    next();
  });

  // Fake latency for testing loading states: ?delay=800 (dev only, anyone could
  // otherwise hold connections open for free)
  if (config.env !== 'production') app.use((req, res, next) => {
    const delay = Number(req.query.delay);
    if (delay > 0) return setTimeout(next, Math.min(delay, 5000));
    return next();
  });

  // --- Static files and docs ---------------------------------------------
  app.use(express.static(path.join(__dirname, '..', 'public')));

  app.get('/docs', (req, res) => res.sendFile(path.join(__dirname, '..', 'public', 'docs.html')));

  // Interactive OpenAPI docs at /swagger
  app.use(
    '/swagger',
    swaggerUi.serve,
    swaggerUi.setup(openapi, {
      customSiteTitle: 'Movie API - Swagger',
      swaggerOptions: {
        persistAuthorization: true,
        docExpansion: 'none',
        filter: true,
        tryItOutEnabled: true,
        displayRequestDuration: true,
      },
    })
  );

  // Raw OpenAPI spec, for importing into Postman / Insomnia / codegen
  app.get('/openapi.json', (req, res) => res.json(openapi));

  // --- API ---------------------------------------------------------------
  app.use('/api', routes);

  // Root: small landing page
  app.get('/', (req, res) => {
    if (req.accepts('html')) return res.sendFile(path.join(__dirname, '..', 'public', 'index.html'));
    return res.json({ success: true, data: { message: 'Movie API calisiyor. /api adresine bakin.' } });
  });

  // --- Error handlers (must stay last) -----------------------------------
  app.use(notFound);
  app.use(errorHandler);

  return app;
}

module.exports = createApp;
