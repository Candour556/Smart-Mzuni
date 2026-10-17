import crypto from "crypto";

// ==========================================
// GENERATE VERIFICATION TOKEN
// ==========================================

export function generateVerificationToken() {
    return crypto.randomBytes(32).toString("hex");
}

// ==========================================
// HASH VERIFICATION TOKEN
// ==========================================

export function hashVerificationToken(token) {
    return crypto
        .createHash("sha256")
        .update(token)
        .digest("hex");
}

// ==========================================
// GENERATE TOKEN EXPIRY
// ==========================================

export function getVerificationTokenExpiry(
    minutes = 30
) {
    return new Date(
        Date.now() + minutes * 60 * 1000
    ).toISOString();
}

// ==========================================
// COMPARE VERIFICATION TOKEN
// ==========================================

export function compareVerificationToken(
    token,
    hashedToken
) {
    const hashedProvidedToken =
        hashVerificationToken(token);

    return crypto.timingSafeEqual(
        Buffer.from(hashedProvidedToken, "hex"),
        Buffer.from(hashedToken, "hex")
    );
}