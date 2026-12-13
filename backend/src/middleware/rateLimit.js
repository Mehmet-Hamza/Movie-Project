'use strict';

const ApiError = require('../utils/ApiError');

/**
 * Minimal in-memory rate limiter: at most `max` requests per IP per window, then 429.
 *   rateLimit({ windowMs: 15 * 60 * 1000, max: 10 })  -> 10 tries per 15 minutes
 *
 * Counters reset on restart and aren't shared between instances.
 * Good enough for a single server; use Redis or similar if that changes.
 */
function rateLimit({ windowMs, max, message }) {
  const hits = new Map(); // ip -> { count, resetAt }

  // Drop expired entries now and then so the map doesn't grow forever
  setInterval(() => {
    const now = Date.now();
    for (const [ip, entry] of hits) if (entry.resetAt <= now) hits.delete(ip);
  }, windowMs).unref();

  return (req, res, next) => {
    const now = Date.now();
    const ip = req.ip || 'unknown';
    let entry = hits.get(ip);

    if (!entry || entry.resetAt <= now) {
      entry = { count: 0, resetAt: now + windowMs };
      hits.set(ip, entry);
    }

    entry.count += 1;

    const remaining = Math.max(0, max - entry.count);
    res.setHeader('RateLimit-Limit', String(max));
    res.setHeader('RateLimit-Remaining', String(remaining));

    if (entry.count > max) {
      const retryAfter = Math.ceil((entry.resetAt - now) / 1000);
      res.setHeader('Retry-After', String(retryAfter));
      return next(new ApiError(429, message || 'Cok fazla deneme yapildi. Lutfen biraz sonra tekrar deneyin.', 'TOO_MANY_REQUESTS'));
    }

    return next();
  };
}

module.exports = rateLimit;
