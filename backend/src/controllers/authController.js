
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";

import {
    getUserByRegistrationNumber,
    getUserByVerificationToken,
    getUserByPasswordResetToken,
    updateLastLogin,
    createPendingUser,
    verifyUserEmail,
    updateVerificationToken,
    updatePasswordResetToken,
    updatePasswordAndClearResetToken
} from "../models/userModel.js";

import { getByRegistrationNumber } from "../models/mzuniStudentRegistryModel.js";

import {
    generateVerificationToken,
    hashVerificationToken,
    getVerificationTokenExpiry
} from "../utils/tokenUtils.js";

import {
    sendVerificationEmail,
    sendPasswordResetEmail
} from "../services/emailService.js";

import {
    logAuthEvent,
    logError,
    logInfo
} from "../utils/logger.js";


// ==========================================
// LOGIN
// ==========================================

export async function login(req, res) {
    try {
        const {
            registration_number,
            password
        } = req.body;

        if (!registration_number || !password) {
            logAuthEvent(
                "LOGIN_ATTEMPT_MISSING_CREDENTIALS",
                null,
                registration_number,
                false
            );

            return res.status(400).json({
                success: false,
                message: "Registration number and password are required."
            });
        }

        const user = await getUserByRegistrationNumber(
            registration_number
        );

        if (!user) {
            logAuthEvent(
                "LOGIN_ATTEMPT_INVALID_USER",
                null,
                registration_number,
                false
            );

            return res.status(401).json({
                success: false,
                message: "Invalid registration number or password."
            });
        }

        if (user.is_active !== 1) {
            logAuthEvent(
                "LOGIN_ATTEMPT_INACTIVE_ACCOUNT",
                user.user_id,
                registration_number,
                false
            );

            return res.status(403).json({
                success: false,
                message: "Your account is inactive."
            });
        }

        const passwordMatch = await bcrypt.compare(
            password,
            user.password_hash
        );

        if (!passwordMatch) {
            logAuthEvent(
                "LOGIN_ATTEMPT_INVALID_PASSWORD",
                user.user_id,
                registration_number,
                false
            );

            return res.status(401).json({
                success: false,
                message: "Invalid registration number or password."
            });
        }

        await updateLastLogin(user.user_id);

        const token = jwt.sign(
            {
                user_id: user.user_id,
                registration_number: user.registration_number,
                role_id: user.role_id,
                role_name: user.role_name
            },
            process.env.JWT_SECRET,
            {
                expiresIn: "1d"
            }
        );

        logAuthEvent(
            "LOGIN_SUCCESS",
            user.user_id,
            registration_number,
            true,
            user.role_name
        );

        return res.json({
            success: true,
            message: "Login successful.",
            data: {
                user: {
                    user_id: user.user_id,
                    registration_number: user.registration_number,
                    role_id: user.role_id,
                    role_name: user.role_name
                },
                token
            }
        });

    } catch (error) {
        logError(
            "Authentication error during login",
            {
                registration_number:
                    req.body?.registration_number
            },
            error.message
        );

        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
}


// ==========================================
// REGISTER
// ==========================================

export async function register(req, res) {
    try {
        let {
            registration_number,
            password
        } = req.body;

        registration_number = String(
            registration_number
        )
            .trim()
            .toUpperCase();

        const registryStudent =
            await getByRegistrationNumber(
                registration_number
            );

        if (!registryStudent) {
            logAuthEvent(
                "REGISTRATION_INVALID_REGISTRY_NUMBER",
                null,
                registration_number,
                false
            );

            return res.status(403).json({
                success: false,
                message:
                    "This registration number is not registered as a valid Mzuni student."
            });
        }

        if (registryStudent.is_active !== 1) {
            logAuthEvent(
                "REGISTRATION_INACTIVE_REGISTRY_NUMBER",
                null,
                registration_number,
                false
            );

            return res.status(403).json({
                success: false,
                message:
                    "This Mzuni student registration is currently inactive."
            });
        }

        const existingUser =
            await getUserByRegistrationNumber(
                registration_number
            );

        if (existingUser) {
            logAuthEvent(
                "REGISTRATION_EXISTING_ACCOUNT",
                existingUser.user_id,
                registration_number,
                false
            );

            return res.status(409).json({
                success: false,
                message:
                    "An account already exists for this registration number."
            });
        }

        const email =
            `${registration_number.toLowerCase()}@my.mzuni.ac`;

        const passwordHash =
            await bcrypt.hash(password, 12);

        const verificationToken =
            generateVerificationToken();

        const hashedVerificationToken =
            hashVerificationToken(
                verificationToken
            );

        const verificationExpiresAt =
            getVerificationTokenExpiry(30);

        const STUDENT_ROLE_ID = 1;

        const result =
            await createPendingUser(
                registration_number,
                passwordHash,
                STUDENT_ROLE_ID,
                email,
                hashedVerificationToken,
                verificationExpiresAt
            );

        await sendVerificationEmail(
            email,
            registration_number,
            verificationToken
        );

        logInfo(
            "Student registration completed and verification email sent",
            {
                user_id: result.lastID,
                registration_number,
                email
            }
        );

        logAuthEvent(
            "REGISTRATION_SUCCESS",
            result.lastID,
            registration_number,
            true,
            "Student"
        );

        return res.status(201).json({
            success: true,
            message:
                "Registration successful. Please check your Mzuni institutional email to verify your account.",
            data: {
                registration_number,
                email
            }
        });

    } catch (error) {
        logError(
            "Error during student registration",
            {
                registration_number:
                    req.body?.registration_number
            },
            error.message
        );

        return res.status(500).json({
            success: false,
            message:
                "Registration failed. Please try again later."
        });
    }
}


// ==========================================
// VERIFY EMAIL
// ==========================================

export async function verifyEmail(req, res) {
    try {
        const { token } = req.query;

        if (!token) {
            return res.status(400).json({
                success: false,
                message: "Verification token is required."
            });
        }

        const hashedToken =
            hashVerificationToken(token);

        const user =
            await getUserByVerificationToken(
                hashedToken
            );

        if (!user) {
            return res.status(400).json({
                success: false,
                message:
                    "Invalid or expired verification link."
            });
        }

        if (user.email_verified === 1) {
            return res.status(200).json({
                success: true,
                message:
                    "Your email address has already been verified."
            });
        }

        const expiresAt =
            new Date(
                user.verification_expires_at
            );

        if (
            Number.isNaN(expiresAt.getTime()) ||
            expiresAt.getTime() < Date.now()
        ) {
            return res.status(400).json({
                success: false,
                message:
                    "This verification link has expired. Please request a new verification email."
            });
        }

        await verifyUserEmail(
            user.user_id
        );

        logAuthEvent(
            "EMAIL_VERIFICATION_SUCCESS",
            user.user_id,
            user.registration_number,
            true,
            user.role_name
        );

        logInfo(
            "Student email verified successfully",
            {
                user_id: user.user_id,
                registration_number:
                    user.registration_number,
                email: user.email
            }
        );

        return res.status(200).json({
            success: true,
            message:
                "Email verified successfully. Your Smart Mzuni account is now active.",
            data: {
                registration_number:
                    user.registration_number,
                email: user.email
            }
        });

    } catch (error) {
        logError(
            "Error verifying student email",
            {
                token_provided:
                    Boolean(req.query?.token)
            },
            error.message
        );

        return res.status(500).json({
            success: false,
            message:
                "Email verification failed. Please try again later."
        });
    }
}


// ==========================================
// RESEND VERIFICATION EMAIL
// ==========================================

export async function resendVerification(req, res) {
    try {
        let {
            registration_number
        } = req.body;

        if (!registration_number) {
            return res.status(400).json({
                success: false,
                message:
                    "Registration number is required."
            });
        }

        registration_number =
            String(registration_number)
                .trim()
                .toUpperCase();

        const user =
            await getUserByRegistrationNumber(
                registration_number
            );

        if (!user) {
            logAuthEvent(
                "RESEND_VERIFICATION_INVALID_USER",
                null,
                registration_number,
                false
            );

            return res.status(404).json({
                success: false,
                message:
                    "No account found for this registration number."
            });
        }

        if (user.email_verified === 1) {
            logAuthEvent(
                "RESEND_VERIFICATION_ALREADY_VERIFIED",
                user.user_id,
                registration_number,
                false
            );

            return res.status(400).json({
                success: false,
                message:
                    "This email address has already been verified."
            });
        }

        const verificationToken =
            generateVerificationToken();

        const hashedVerificationToken =
            hashVerificationToken(
                verificationToken
            );

        const verificationExpiresAt =
            getVerificationTokenExpiry(30);

        await updateVerificationToken(
            user.user_id,
            hashedVerificationToken,
            verificationExpiresAt
        );

        await sendVerificationEmail(
            user.email,
            registration_number,
            verificationToken
        );

        logInfo(
            "Verification email resent",
            {
                user_id: user.user_id,
                registration_number,
                email: user.email
            }
        );

        logAuthEvent(
            "RESEND_VERIFICATION_SUCCESS",
            user.user_id,
            registration_number,
            true,
            user.role_name
        );

        return res.status(200).json({
            success: true,
            message:
                "A new verification email has been sent. Please check your Mzuni institutional email.",
            data: {
                registration_number,
                email: user.email
            }
        });

    } catch (error) {
        logError(
            "Error resending verification email",
            {
                registration_number:
                    req.body?.registration_number
            },
            error.message
        );

        return res.status(500).json({
            success: false,
            message:
                "Failed to resend verification email. Please try again later."
        });
    }
}


// ==========================================
// FORGOT PASSWORD
// ==========================================

export async function forgotPassword(req, res) {
    try {
        let {
            registration_number
        } = req.body;

        registration_number =
            String(registration_number)
                .trim()
                .toUpperCase();

        const user =
            await getUserByRegistrationNumber(
                registration_number
            );

        /*
         * Always return the same response whether the
         * account exists or not. This prevents attackers
         * from discovering valid registration numbers.
         */

        if (!user) {
            logAuthEvent(
                "PASSWORD_RESET_REQUEST_UNKNOWN_USER",
                null,
                registration_number,
                false
            );

            return res.status(200).json({
                success: true,
                message:
                    "If an account exists for this registration number, a password reset email has been sent."
            });
        }

        /*
         * Password reset should only be available to
         * active accounts with verified email addresses.
         */

        if (
            user.is_active !== 1 ||
            user.email_verified !== 1 ||
            !user.email
        ) {
            logAuthEvent(
                "PASSWORD_RESET_REQUEST_NOT_ELIGIBLE",
                user.user_id,
                registration_number,
                false,
                user.role_name
            );

            return res.status(200).json({
                success: true,
                message:
                    "If an account exists for this registration number, a password reset email has been sent."
            });
        }

        const resetToken =
            generateVerificationToken();

        const hashedResetToken =
            hashVerificationToken(
                resetToken
            );

        const resetExpiresAt =
            getVerificationTokenExpiry(30);

        await updatePasswordResetToken(
            user.user_id,
            hashedResetToken,
            resetExpiresAt
        );

        await sendPasswordResetEmail(
            user.email,
            registration_number,
            resetToken
        );

        logInfo(
            "Password reset email sent",
            {
                user_id: user.user_id,
                registration_number,
                email: user.email
            }
        );

        logAuthEvent(
            "PASSWORD_RESET_REQUEST_SUCCESS",
            user.user_id,
            registration_number,
            true,
            user.role_name
        );

        return res.status(200).json({
            success: true,
            message:
                "If an account exists for this registration number, a password reset email has been sent."
        });

    } catch (error) {
        logError(
            "Error requesting password reset",
            {
                registration_number:
                    req.body?.registration_number
            },
            error.message
        );

        return res.status(500).json({
            success: false,
            message:
                "Unable to process password reset request. Please try again later."
        });
    }
}


// ==========================================
// RESET PASSWORD
// ==========================================

export async function resetPassword(req, res) {
    try {
        const {
            token,
            password
        } = req.body;

        if (!token || !password) {
            return res.status(400).json({
                success: false,
                message:
                    "Password reset token and new password are required."
            });
        }

        const hashedToken =
            hashVerificationToken(token);

        const user =
            await getUserByPasswordResetToken(
                hashedToken
            );

        if (!user) {
            return res.status(400).json({
                success: false,
                message:
                    "Invalid or expired password reset link."
            });
        }

        const expiresAt =
            new Date(
                user.password_reset_expires_at
            );

        if (
            Number.isNaN(expiresAt.getTime()) ||
            expiresAt.getTime() < Date.now()
        ) {
            return res.status(400).json({
                success: false,
                message:
                    "This password reset link has expired. Please request a new one."
            });
        }

        const passwordHash =
            await bcrypt.hash(password, 12);

        await updatePasswordAndClearResetToken(
            user.user_id,
            passwordHash
        );

        logInfo(
            "Student password reset successfully",
            {
                user_id: user.user_id,
                registration_number:
                    user.registration_number
            }
        );

        logAuthEvent(
            "PASSWORD_RESET_SUCCESS",
            user.user_id,
            user.registration_number,
            true,
            user.role_name
        );

        return res.status(200).json({
            success: true,
            message:
                "Password reset successfully. You can now sign in with your new password."
        });

    } catch (error) {
        logError(
            "Error resetting password",
            {
                token_provided:
                    Boolean(req.body?.token)
            },
            error.message
        );

        return res.status(500).json({
            success: false,
            message:
                "Unable to reset password. Please try again later."
        });
    }
}

