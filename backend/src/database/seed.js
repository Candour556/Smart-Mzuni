import { getDatabase } from "./connection.js";

async function seedDatabase() {
    const db = await getDatabase();

    console.log("✅ Connected to database.");

    // ==========================================
    // NOTE: Default roles are now seeded in init.js
    // This file can be used for additional test data
    // ==========================================

    // Example: Insert test faculties
    await db.exec(`
        INSERT OR IGNORE INTO Faculties (faculty_name)
        VALUES
            ('School of Science and Technology'),
            ('School of Education'),
            ('School of Business');
    `);

    console.log("✅ Test faculties inserted (if not already present).");

    await db.close();

    console.log("🎉 Database seeding completed.");
}

seedDatabase().catch((error) => {
    console.error("❌ Seeding failed.");
    console.error(error);
});