
import rateLimit from "express-rate-limit";

// ==========================================
// GENERAL API RATE LIMITER
// ==========================================

export const apiLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes

    limit: 100,

    standardHeaders: "draft-8",
    legacyHeaders: false,

    message: {
        success: false,
        message:
            "Too many requests from this IP. Please try again later."
    }
});


// ==========================================
// AUTHENTICATION RATE LIMITER
// ==========================================
//
// Used for login, registration and other
// authentication-sensitive operations.
//

export const authLimiter = rateLimit({
    windowMs: 1 * 60 * 1000, // 15 minutes

    limit: 10,

    standardHeaders: "draft-8",
    legacyHeaders: false,

    message: {
        success: false,
        message:
            "Too many authentication attempts. Please try again later."
    }
});


// ==========================================
// PASSWORD RESET RATE LIMITER
// ==========================================
//
// Password reset requests are more sensitive,
// so this limit is stricter.
//

export const passwordResetLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes

    limit: 5,

    standardHeaders: "draft-8",
    legacyHeaders: false,

    message: {
        success: false,
        message:
            "Too many password reset requests. Please try again later."
    }
});

