const rateLimit = require("express-rate-limit");

// Strict limiter for auth endpoints (login, register)
const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 20,
    message: { error: "Muitas tentativas. Tente novamente em 15 minutos." },
    standardHeaders: true,
    legacyHeaders: false,
});

// General limiter for authenticated write operations
const writeLimiter = rateLimit({
    windowMs: 60 * 1000, // 1 minute
    max: 60,
    message: { error: "Muitas requisições. Tente novamente em 1 minuto." },
    standardHeaders: true,
    legacyHeaders: false,
});

module.exports = { authLimiter, writeLimiter };
