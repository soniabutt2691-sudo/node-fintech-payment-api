const rateLimit = require('express-rate-limit');
const logger = require('../utils/logger');

// Store limits in memory for simplicity (as per requirements for easy local setup)
// In production, use RedisStore.

const limiters = new Map();

const getRateLimiter = (clientId, limit) => {
    if (!limiters.has(clientId)) {
        limiters.set(clientId, rateLimit({
            windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS) || 60 * 1000, // 1 minute
            max: limit || parseInt(process.env.RATE_LIMIT_MAX) || 100,
            standardHeaders: true,
            legacyHeaders: false,
            handler: (req, res, next, options) => {
                logger.warn(`Rate limit exceeded for client ${clientId}`);
                res.status(429).json({
                    success: false,
                    error: { code: 429, message: 'Too many requests, please try again later.' }
                });
            },
            keyGenerator: (req) => clientId // Use client ID as key
        }));
    }
    return limiters.get(clientId);
};

const rateLimiterMiddleware = (req, res, next) => {
    if (!req.client) {
        // If auth failed or skipped, just proceed (or fail if auth is required)
        // But this middleware should be after auth.
        return next();
    }

    const clientId = req.client.id;
    const limit = req.client.rate_limit; // usage limit from DB

    const limiter = getRateLimiter(clientId, limit);
    limiter(req, res, next);
};

module.exports = rateLimiterMiddleware;
