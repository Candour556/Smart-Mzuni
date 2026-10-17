import { getDatabase } from "./connection.js";

async function migrateClasses() {
    const db = await getDatabase();

    console.log("🔄 Starting Classes migration...");

    try {

        // ==========================================
        // CREATE CLASSES TABLE
        // ==========================================

        await db.exec(`
            CREATE TABLE IF NOT EXISTS Classes (
                class_id INTEGER PRIMARY KEY AUTOINCREMENT,

                class_name TEXT NOT NULL,

                programme_id INTEGER NOT NULL,

                year_of_study INTEGER NOT NULL
                    CHECK (year_of_study > 0),

                created_at DATETIME NOT NULL
                    DEFAULT CURRENT_TIMESTAMP,

                UNIQUE (
                    class_name,
                    programme_id,
                    year_of_study
                ),

                FOREIGN KEY (programme_id)
                    REFERENCES Programmes(programme_id)
                    ON DELETE RESTRICT
                    ON UPDATE CASCADE
            );
        `);

        console.log("✅ Classes table created.");


        // ==========================================
        // ADD CLASS_ID TO STUDENTS
        // ==========================================

        const columns = await db.all(`
            PRAGMA table_info(Students);
        `);

        const classIdExists = columns.some(
            column => column.name === "class_id"
        );

        if (!classIdExists) {

            await db.exec(`
                ALTER TABLE Students
                ADD COLUMN class_id INTEGER
                REFERENCES Classes(class_id)
                ON DELETE RESTRICT
                ON UPDATE CASCADE;
            `);

            console.log("✅ class_id added to Students table.");

        } else {

            console.log("ℹ️ class_id already exists in Students.");

        }


        console.log("🎉 Classes migration completed successfully.");

    } catch (error) {

        console.error("❌ Classes migration failed.");
        console.error(error);

    } finally {

        await db.close();

    }
}

migrateClasses();