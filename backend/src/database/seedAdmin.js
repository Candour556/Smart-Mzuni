import bcrypt from "bcrypt";

import { getDatabase } from "./connection.js";


async function seedAdministrator() {
    const db = await getDatabase();

    try {
        console.log("🔐 Creating Administrator account...");

        // ==========================================
        // ADMINISTRATOR DETAILS
        // ==========================================

        const registrationNumber = "ADMIN001";
        const password = "Admin123456";


        // ==========================================
        // CHECK IF ADMIN ALREADY EXISTS
        // ==========================================

        const existingAdmin = await db.get(`
            SELECT
                user_id,
                registration_number,
                role_id
            FROM Users
            WHERE registration_number = ?;
        `, registrationNumber);


        if (existingAdmin) {
            console.log("⚠️ Administrator account already exists.");

            console.log({
                user_id: existingAdmin.user_id,
                registration_number: existingAdmin.registration_number,
                role_id: existingAdmin.role_id
            });

            return;
        }


        // ==========================================
        // GET ADMINISTRATOR ROLE
        // ==========================================

        const administratorRole = await db.get(`
            SELECT role_id
            FROM Roles
            WHERE role_name = 'Administrator';
        `);


        if (!administratorRole) {
            throw new Error(
                "Administrator role was not found."
            );
        }


        // ==========================================
        // HASH PASSWORD
        // ==========================================

        const passwordHash = await bcrypt.hash(
            password,
            12
        );


        // ==========================================
        // CREATE ADMINISTRATOR
        // ==========================================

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
            administratorRole.role_id
        );


        console.log("✅ Administrator created successfully.");

        console.log(`
========================================
Administrator Login
========================================
Registration Number: ${registrationNumber}
Password: ${password}
User ID: ${result.lastID}
Role: Administrator
========================================
        `);

    } catch (error) {

        console.error(
            "❌ Failed to create Administrator."
        );

        console.error(error);

    } finally {

        await db.close();

    }
}


seedAdministrator();