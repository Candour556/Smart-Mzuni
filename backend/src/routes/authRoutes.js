
import express from "express";
import {
    authLimiter,
    passwordResetLimiter
} from "../middleware/rateLimiter.js";

import { validate } from "../middleware/validationMiddleware.js";
import { authSchemas } from "../utils/validationSchemas.js";

import {
    login,
    register,
    verifyEmail,
    resendVerification,
    forgotPassword,
    resetPassword
} from "../controllers/authController.js";

const router = express.Router();


// ==========================================
// REGISTER
// ==========================================
router.post(
    "/register",
    authLimiter,
    validate(authSchemas.register),
    register
);


// ==========================================
// VERIFY EMAIL
// ==========================================

router.get(
    "/verify-email",
    validate(authSchemas.verifyEmail),
    verifyEmail
);


// ==========================================
// LOGIN
// ==========================================

router.post(
    "/login",
    authLimiter,
    validate(authSchemas.login),
    login
);

// ==========================================
// RESEND VERIFICATION EMAIL
// ==========================================

router.post(
    "/resend-verification",
    validate(authSchemas.resendVerification),
    resendVerification
);


// ==========================================
// FORGOT PASSWORD
// ==========================================


router.post(
    "/forgot-password",
    passwordResetLimiter,
    validate(authSchemas.forgotPassword),
    forgotPassword
);



// ==========================================
// RESET PASSWORD
// ==========================================
router.post(
    "/reset-password",
    passwordResetLimiter,
    validate(authSchemas.resetPassword),
    resetPassword
);


export default router;






