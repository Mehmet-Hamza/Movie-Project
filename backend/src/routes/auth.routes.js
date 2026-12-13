'use strict';

const router = require('express').Router();
const auth = require('../controllers/auth.controller');
const { requireAuth } = require('../middleware/auth');
const rateLimit = require('../middleware/rateLimit');

// Brute force protection: 10 login attempts per IP every 15 minutes
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: 'Cok fazla giris denemesi yapildi. 15 dakika sonra tekrar deneyin.',
});

// Spam signups: 10 per IP per hour
const registerLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 10,
  message: 'Cok fazla kayit denemesi yapildi. Daha sonra tekrar deneyin.',
});

router.post('/register', registerLimiter, auth.register);
router.post('/login', loginLimiter, auth.login);
router.get('/me', requireAuth, auth.me);
router.patch('/me', requireAuth, auth.updateMe);
router.patch('/me/password', requireAuth, loginLimiter, auth.changePassword);
router.patch('/me/onboarding', requireAuth, auth.updateOnboarding);

module.exports = router;
