import { getDatabase } from "../database/connection.js";


// ==========================================
// NORMALIZE REGISTRATION NUMBER
// ==========================================

function normalizeRegistrationNumber(registrationNumber) {
    return String(registrationNumber)
        .trim()
        .toUpperCase();
}


// ==========================================
// ADD REGISTRATION NUMBER
// ==========================================

export async function addRegistrationNumber(
    registrationNumber
) {
    const db = await getDatabase();

    try {
        const normalizedRegistrationNumber =
            normalizeRegistrationNumber(
                registrationNumber
            );

        return await db.run(`
            INSERT INTO MzuniStudentRegistry (
                registration_number
            )
            VALUES (?);
        `, normalizedRegistrationNumber);

    } finally {
        await db.close();
    }
}


// ==========================================
// GET REGISTRATION NUMBER
// ==========================================

export async function getByRegistrationNumber(
    registrationNumber
) {
    const db = await getDatabase();

    try {
        const normalizedRegistrationNumber =
            normalizeRegistrationNumber(
                registrationNumber
            );

        return await db.get(`
            SELECT
                registry_id,
                registration_number,
                is_active,
                created_at,
                updated_at
            FROM MzuniStudentRegistry
            WHERE registration_number = ?;
        `, normalizedRegistrationNumber);

    } finally {
        await db.close();
    }
}


// ==========================================
// GET ALL REGISTERED STUDENTS
// ==========================================

export async function getAll() {
    const db = await getDatabase();

    try {
        return await db.all(`
            SELECT
                registry_id,
                registration_number,
                is_active,
                created_at,
                updated_at
            FROM MzuniStudentRegistry
            ORDER BY registration_number ASC;
        `);

    } finally {
        await db.close();
    }
}


// ==========================================
// DEACTIVATE REGISTRATION NUMBER
// ==========================================

export async function deactivateRegistrationNumber(
    registrationNumber
) {
    const db = await getDatabase();

    try {
        const normalizedRegistrationNumber =
            normalizeRegistrationNumber(
                registrationNumber
            );

        return await db.run(`
            UPDATE MzuniStudentRegistry
            SET
                is_active = 0,
                updated_at = CURRENT_TIMESTAMP
            WHERE registration_number = ?;
        `, normalizedRegistrationNumber);

    } finally {
        await db.close();
    }
}


// ==========================================
// ACTIVATE REGISTRATION NUMBER
// ==========================================

export async function activateRegistrationNumber(
    registrationNumber
) {
    const db = await getDatabase();

    try {
        const normalizedRegistrationNumber =
            normalizeRegistrationNumber(
                registrationNumber
            );

        return await db.run(`
            UPDATE MzuniStudentRegistry
            SET
                is_active = 1,
                updated_at = CURRENT_TIMESTAMP
            WHERE registration_number = ?;
        `, normalizedRegistrationNumber);

    } finally {
        await db.close();
    }
}