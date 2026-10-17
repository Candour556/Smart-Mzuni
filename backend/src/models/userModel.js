
import { getDatabase } from "../database/connection.js";
import {
    logDatabaseOperation,
    logError
} from "../utils/logger.js";

// ==========================================
// GET ALL USERS
// ==========================================

export async function getAllUsers() {
    const db = await getDatabase();

    try {
        return await db.all(`
            SELECT
                u.user_id,
                u.registration_number,
                u.email,
                u.email_verified,
                u.role_id,
                r.role_name,
                u.is_active,
                u.created_at,
                u.updated_at,
                u.last_login
            FROM Users u
            INNER JOIN Roles r
                ON u.role_id = r.role_id
            ORDER BY u.user_id DESC;
        `);
    } finally {
        await db.close();
    }
}


// ==========================================
// GET USER BY ID
// ==========================================

export async function getUserById(userId) {
    const db = await getDatabase();

    try {
        return await db.get(`
            SELECT
                u.user_id,
                u.registration_number,
                u.email,
                u.email_verified,
                u.role_id,
                r.role_name,
                u.is_active,
                u.created_at,
                u.updated_at,
                u.last_login
            FROM Users u
            INNER JOIN Roles r
                ON u.role_id = r.role_id
            WHERE u.user_id = ?;
        `, userId);
    } finally {
        await db.close();
    }
}


// ==========================================
// GET USER BY REGISTRATION NUMBER
// ==========================================

export async function getUserByRegistrationNumber(
    registrationNumber
) {
    const db = await getDatabase();

    try {
        return await db.get(`
            SELECT
                u.user_id,
                u.registration_number,
                u.email,
                u.password_hash,
                u.email_verified,
                u.verification_token,
                u.verification_expires_at,
                u.password_reset_token,
                u.password_reset_expires_at,
                u.role_id,
                r.role_name,
                u.is_active,
                u.created_at,
                u.updated_at,
                u.last_login
            FROM Users u
            INNER JOIN Roles r
                ON u.role_id = r.role_id
            WHERE u.registration_number = ?;
        `, registrationNumber);
    } finally {
        await db.close();
    }
}


// ==========================================
// GET USER BY EMAIL
// ==========================================

export async function getUserByEmail(email) {
    const db = await getDatabase();

    try {
        return await db.get(`
            SELECT
                u.user_id,
                u.registration_number,
                u.email,
                u.password_hash,
                u.email_verified,
                u.verification_token,
                u.verification_expires_at,
                u.password_reset_token,
                u.password_reset_expires_at,
                u.role_id,
                r.role_name,
                u.is_active,
                u.created_at,
                u.updated_at,
                u.last_login
            FROM Users u
            INNER JOIN Roles r
                ON u.role_id = r.role_id
            WHERE LOWER(u.email) = LOWER(?);
        `, email);
    } finally {
        await db.close();
    }
}


// ==========================================
// GET USER BY VERIFICATION TOKEN
// ==========================================

export async function getUserByVerificationToken(
    verificationToken
) {
    const db = await getDatabase();

    try {
        return await db.get(`
            SELECT
                u.user_id,
                u.registration_number,
                u.email,
                u.email_verified,
                u.verification_token,
                u.verification_expires_at,
                u.is_active,
                u.role_id,
                r.role_name
            FROM Users u
            INNER JOIN Roles r
                ON u.role_id = r.role_id
            WHERE u.verification_token = ?;
        `, verificationToken);
    } finally {
        await db.close();
    }
}


// ==========================================
// GET USER BY PASSWORD RESET TOKEN
// ==========================================

export async function getUserByPasswordResetToken(
    passwordResetToken
) {
    const db = await getDatabase();

    try {
        return await db.get(`
            SELECT
                u.user_id,
                u.registration_number,
                u.email,
                u.password_reset_token,
                u.password_reset_expires_at,
                u.is_active,
                u.email_verified,
                u.role_id,
                r.role_name
            FROM Users u
            INNER JOIN Roles r
                ON u.role_id = r.role_id
            WHERE u.password_reset_token = ?;
        `, passwordResetToken);
    } finally {
        await db.close();
    }
}


// ==========================================
// CREATE USER
// ==========================================

export async function createUser(
    registrationNumber,
    passwordHash,
    roleId
) {
    const db = await getDatabase();

    try {
        const result = await db.run(`
            INSERT INTO Users (
                registration_number,
                password_hash,
                role_id
            )
            VALUES (?, ?, ?);
        `,
            registrationNumber,
            passwordHash,
            roleId
        );

        logDatabaseOperation(
            "INSERT",
            "Users",
            {
                registration_number: registrationNumber,
                role_id: roleId
            },
            true
        );

        return result;
    } catch (error) {
        logError(
            "Database error in createUser",
            {
                registration_number: registrationNumber
            },
            error.message
        );

        throw error;
    } finally {
        await db.close();
    }
}


// ==========================================
// CREATE PENDING USER
// ==========================================

export async function createPendingUser(
    registrationNumber,
    passwordHash,
    roleId,
    email,
    verificationToken,
    verificationExpiresAt
) {
    const db = await getDatabase();

    try {
        const result = await db.run(`
            INSERT INTO Users (
                registration_number,
                password_hash,
                role_id,
                email,
                email_verified,
                verification_token,
                verification_expires_at,
                is_active
            )
            VALUES (?, ?, ?, ?, 0, ?, ?, 0);
        `,
            registrationNumber,
            passwordHash,
            roleId,
            email,
            verificationToken,
            verificationExpiresAt
        );

        logDatabaseOperation(
            "INSERT",
            "Users",
            {
                registration_number: registrationNumber,
                email,
                role_id: roleId,
                email_verified: 0,
                is_active: 0
            },
            true
        );

        return result;
    } catch (error) {
        logError(
            "Database error in createPendingUser",
            {
                registration_number: registrationNumber,
                email
            },
            error.message
        );

        throw error;
    } finally {
        await db.close();
    }
}


// ==========================================
// UPDATE USER
// ==========================================

export async function updateUser(
    userId,
    registrationNumber,
    roleId,
    isActive
) {
    const db = await getDatabase();

    try {
        const result = await db.run(`
            UPDATE Users
            SET
                registration_number = ?,
                role_id = ?,
                is_active = ?,
                updated_at = CURRENT_TIMESTAMP
            WHERE user_id = ?;
        `,
            registrationNumber,
            roleId,
            isActive,
            userId
        );

        logDatabaseOperation(
            "UPDATE",
            "Users",
            {
                user_id: userId,
                is_active: isActive,
                role_id: roleId
            },
            true
        );

        return result;
    } catch (error) {
        logError(
            "Database error in updateUser",
            {
                user_id: userId
            },
            error.message
        );

        throw error;
    } finally {
        await db.close();
    }
}


// ==========================================
// VERIFY USER EMAIL
// ==========================================

export async function verifyUserEmail(userId) {
    const db = await getDatabase();

    try {
        const result = await db.run(`
            UPDATE Users
            SET
                email_verified = 1,
                is_active = 1,
                verification_token = NULL,
                verification_expires_at = NULL,
                updated_at = CURRENT_TIMESTAMP
            WHERE user_id = ?;
        `, userId);

        logDatabaseOperation(
            "UPDATE",
            "Users",
            {
                user_id: userId,
                email_verified: 1,
                is_active: 1
            },
            true
        );

        return result;
    } finally {
        await db.close();
    }
}


// ==========================================
// UPDATE VERIFICATION TOKEN
// ==========================================

export async function updateVerificationToken(
    userId,
    verificationToken,
    verificationExpiresAt
) {
    const db = await getDatabase();

    try {
        return await db.run(`
            UPDATE Users
            SET
                verification_token = ?,
                verification_expires_at = ?,
                updated_at = CURRENT_TIMESTAMP
            WHERE user_id = ?;
        `,
            verificationToken,
            verificationExpiresAt,
            userId
        );
    } finally {
        await db.close();
    }
}


// ==========================================
// CLEAR VERIFICATION TOKEN
// ==========================================

export async function clearVerificationToken(userId) {
    const db = await getDatabase();

    try {
        return await db.run(`
            UPDATE Users
            SET
                verification_token = NULL,
                verification_expires_at = NULL,
                updated_at = CURRENT_TIMESTAMP
            WHERE user_id = ?;
        `, userId);
    } finally {
        await db.close();
    }
}


// ==========================================
// SAVE PASSWORD RESET TOKEN
// ==========================================

export async function updatePasswordResetToken(
    userId,
    passwordResetToken,
    passwordResetExpiresAt
) {
    const db = await getDatabase();

    try {
        const result = await db.run(`
            UPDATE Users
            SET
                password_reset_token = ?,
                password_reset_expires_at = ?,
                updated_at = CURRENT_TIMESTAMP
            WHERE user_id = ?;
        `,
            passwordResetToken,
            passwordResetExpiresAt,
            userId
        );

        logDatabaseOperation(
            "UPDATE",
            "Users",
            {
                user_id: userId,
                password_reset_token: true
            },
            true
        );

        return result;
    } catch (error) {
        logError(
            "Database error in updatePasswordResetToken",
            {
                user_id: userId
            },
            error.message
        );

        throw error;
    } finally {
        await db.close();
    }
}


// ==========================================
// UPDATE PASSWORD AND CLEAR RESET TOKEN
// ==========================================

export async function updatePasswordAndClearResetToken(
    userId,
    passwordHash
) {
    const db = await getDatabase();

    try {
        const result = await db.run(`
            UPDATE Users
            SET
                password_hash = ?,
                password_reset_token = NULL,
                password_reset_expires_at = NULL,
                updated_at = CURRENT_TIMESTAMP
            WHERE user_id = ?;
        `,
            passwordHash,
            userId
        );

        logDatabaseOperation(
            "UPDATE",
            "Users",
            {
                user_id: userId,
                password_updated: true,
                password_reset_token_cleared: true
            },
            true
        );

        return result;
    } catch (error) {
        logError(
            "Database error in updatePasswordAndClearResetToken",
            {
                user_id: userId
            },
            error.message
        );

        throw error;
    } finally {
        await db.close();
    }
}


// ==========================================
// CLEAR PASSWORD RESET TOKEN
// ==========================================

export async function clearPasswordResetToken(userId) {
    const db = await getDatabase();

    try {
        return await db.run(`
            UPDATE Users
            SET
                password_reset_token = NULL,
                password_reset_expires_at = NULL,
                updated_at = CURRENT_TIMESTAMP
            WHERE user_id = ?;
        `,
            userId
        );
    } finally {
        await db.close();
    }
}


// ==========================================
// UPDATE LAST LOGIN
// ==========================================

export async function updateLastLogin(userId) {
    const db = await getDatabase();

    try {
        return await db.run(`
            UPDATE Users
            SET
                last_login = CURRENT_TIMESTAMP
            WHERE user_id = ?;
        `, userId);
    } finally {
        await db.close();
    }
}


// ==========================================
// DELETE USER
// ==========================================

export async function deleteUser(userId) {
    const db = await getDatabase();

    try {
        const result = await db.run(`
            DELETE FROM Users
            WHERE user_id = ?;
        `, userId);

        logDatabaseOperation(
            "DELETE",
            "Users",
            {
                user_id: userId
            },
            true
        );

        return result;
    } catch (error) {
        logError(
            "Database error in deleteUser",
            {
                user_id: userId
            },
            error.message
        );

        throw error;
    } finally {
        await db.close();
    }
}

