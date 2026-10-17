
import { getDatabase } from "./connection.js";

async function addPasswordResetColumns() {
    const db = await getDatabase();

    try {
        console.log("🔄 Checking Users table...");

        const columns = await db.all(`
            PRAGMA table_info(Users);
        `);

        const columnNames = columns.map((column) => column.name);

        // ==========================================
        // PASSWORD RESET TOKEN
        // ==========================================

        if (!columnNames.includes("password_reset_token")) {
            await db.exec(`
                ALTER TABLE Users
                ADD COLUMN password_reset_token TEXT;
            `);

            console.log("✅ Added password_reset_token.");
        } else {
            console.log("ℹ️ password_reset_token already exists.");
        }

        // ==========================================
        // PASSWORD RESET TOKEN EXPIRY
        // ==========================================

        if (!columnNames.includes("password_reset_expires_at")) {
            await db.exec(`
                ALTER TABLE Users
                ADD COLUMN password_reset_expires_at DATETIME;
            `);

            console.log("✅ Added password_reset_expires_at.");
        } else {
            console.log("ℹ️ password_reset_expires_at already exists.");
        }

        console.log("🎉 Password reset columns are ready.");
    } catch (error) {
        console.error("❌ Failed to add password reset columns.");
        console.error(error);
    } finally {
        await db.close();
    }
}

addPasswordResetColumns();
