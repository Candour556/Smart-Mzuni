
import nodemailer from "nodemailer";
import crypto from "crypto";
import {
    logError
} from "../utils/logger.js";

// ==========================================
// CONFIG
// ==========================================

const {
    SMTP_HOST,
    SMTP_PORT,
    SMTP_USER,
    SMTP_PASS,
    EMAIL_FROM,
    APP_BASE_URL,
    FRONTEND_URL
} = process.env;

const VERIFICATION_TOKEN_TTL_HOURS = 24;
const PASSWORD_RESET_TOKEN_TTL_MINUTES = 30;

let transporter = null;

// ==========================================
// GET TRANSPORTER (lazy singleton)
// ==========================================

function getTransporter() {
    if (transporter) {
        return transporter;
    }

    if (!SMTP_HOST || !SMTP_USER || !SMTP_PASS) {
        // Dev mode: no SMTP configured yet.
        return null;
    }

    transporter = nodemailer.createTransport({
        host: SMTP_HOST,
        port: Number(SMTP_PORT) || 587,
        secure: Number(SMTP_PORT) === 465,
        auth: {
            user: SMTP_USER,
            pass: SMTP_PASS
        }
    });

    return transporter;
}

// ==========================================
// GENERATE VERIFICATION TOKEN
// ==========================================

export function generateVerificationToken() {
    const token = crypto.randomBytes(32).toString("hex");

    const expiresAt = new Date(
        Date.now() + VERIFICATION_TOKEN_TTL_HOURS * 60 * 60 * 1000
    ).toISOString();

    return {
        token,
        expiresAt
    };
}

// ==========================================
// SEND VERIFICATION EMAIL
// ==========================================

export async function sendVerificationEmail(
    toEmail,
    registrationNumber,
    verificationToken
) {
    const verificationLink =
        `${FRONTEND_URL || "http://localhost:5173"}/verify-email?token=${verificationToken}`;

    const subject = "Verify your Smart Mzuni account";

    const html = `
        <div style="font-family: Arial, sans-serif; line-height: 1.5;">
            <h2>Verify your account</h2>

            <p>Hi ${registrationNumber},</p>

            <p>
                Please confirm this is your institutional email by
                clicking the link below. This link expires in
                ${VERIFICATION_TOKEN_TTL_HOURS} hours.
            </p>

            <p>
                <a href="${verificationLink}">
                    Verify my email
                </a>
            </p>

            <p>
                If you didn't request this, you can ignore this email.
            </p>
        </div>
    `;

    const client = getTransporter();

    if (!client) {
        console.log("========================================");
        console.log("[DEV] Verification email not sent (no SMTP configured)");
        console.log(`To: ${toEmail}`);
        console.log(`Link: ${verificationLink}`);
        console.log("========================================");

        return {
            success: true,
            devMode: true
        };
    }

    try {
        await client.sendMail({
            from: EMAIL_FROM || SMTP_USER,
            to: toEmail,
            subject,
            html
        });

        return {
            success: true,
            devMode: false
        };
    } catch (error) {
        logError(
            "Failed to send verification email",
            { to: toEmail },
            error.message
        );

        throw error;
    }
}

// ==========================================
// SEND PASSWORD RESET EMAIL
// ==========================================

export async function sendPasswordResetEmail(
    toEmail,
    registrationNumber,
    resetToken
) {
    const resetLink =
        `${FRONTEND_URL || "http://localhost:5173"}/reset-password?token=${resetToken}`;

    const subject = "Reset your Smart Mzuni password";

    const html = `
        <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #222;">
            <h2>Reset your Smart Mzuni password</h2>

            <p>Hi ${registrationNumber},</p>

            <p>
                We received a request to reset the password for your
                Smart Mzuni account.
            </p>

            <p>
                Click the button below to create a new password.
                This link expires in
                ${PASSWORD_RESET_TOKEN_TTL_MINUTES} minutes.
            </p>

            <p>
                <a
                    href="${resetLink}"
                    style="
                        display: inline-block;
                        padding: 12px 20px;
                        background-color: #166534;
                        color: #ffffff;
                        text-decoration: none;
                        border-radius: 8px;
                        font-weight: bold;
                    "
                >
                    Reset My Password
                </a>
            </p>

            <p>
                If the button does not work, copy and paste this link
                into your browser:
            </p>

            <p>
                ${resetLink}
            </p>

            <p>
                If you did not request a password reset, you can safely
                ignore this email. Your password will remain unchanged.
            </p>

            <p>
                For security reasons, this link can only be used once.
            </p>

            <p>
                — Smart Mzuni
            </p>
        </div>
    `;

    const client = getTransporter();

    if (!client) {
        console.log("========================================");
        console.log("[DEV] Password reset email not sent (no SMTP configured)");
        console.log(`To: ${toEmail}`);
        console.log(`Link: ${resetLink}`);
        console.log("========================================");

        return {
            success: true,
            devMode: true
        };
    }

    try {
        await client.sendMail({
            from: EMAIL_FROM || SMTP_USER,
            to: toEmail,
            subject,
            html
        });

        return {
            success: true,
            devMode: false
        };
    } catch (error) {
        logError(
            "Failed to send password reset email",
            { to: toEmail },
            error.message
        );

        throw error;
    }
}

// ==========================================
// VERIFY EMAIL CONFIG
// ==========================================

export async function verifyEmailConfig() {
    const client = getTransporter();

    if (!client) {
        console.log(
            "[emailService] Running in dev mode — no SMTP configured."
        );

        return false;
    }

    try {
        await client.verify();

        console.log("[emailService] SMTP connection verified.");

        return true;
    } catch (error) {
        logError(
            "SMTP verification failed",
            {},
            error.message
        );

        return false;
    }
}

