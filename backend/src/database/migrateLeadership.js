
import { getDatabase } from "./connection.js";

async function migrateLeadership() {
    const db = await getDatabase();

    try {
        console.log("🔄 Starting Leadership migration...");

        // ==========================================
        // LEADERSHIP POSITIONS TABLE
        // ==========================================

        await db.exec(`
            CREATE TABLE IF NOT EXISTS LeadershipPositions (
                position_id INTEGER PRIMARY KEY AUTOINCREMENT,

                position_name TEXT NOT NULL UNIQUE,

                description TEXT,

                created_at DATETIME NOT NULL
                    DEFAULT CURRENT_TIMESTAMP
            );
        `);

        console.log("✅ LeadershipPositions table created.");


        // ==========================================
        // DEFAULT POSITIONS
        // ==========================================

        await db.exec(`
            INSERT OR IGNORE INTO LeadershipPositions
                (position_name, description)
            VALUES
                (
                    'SRC',
                    'Student Representative Council member.'
                ),
                (
                    'CLASS_REP',
                    'Representative responsible for a specific class.'
                );
        `);

        console.log("✅ Default leadership positions inserted.");


        // ==========================================
        // STUDENT LEADERSHIP TABLE
        // ==========================================

        await db.exec(`
            CREATE TABLE IF NOT EXISTS StudentLeadership (
                leadership_id INTEGER PRIMARY KEY AUTOINCREMENT,

                student_id INTEGER NOT NULL,

                position_id INTEGER NOT NULL,

                class_id INTEGER,

                is_active INTEGER NOT NULL DEFAULT 1
                    CHECK (is_active IN (0, 1)),

                started_at DATETIME NOT NULL
                    DEFAULT CURRENT_TIMESTAMP,

                ended_at DATETIME,

                FOREIGN KEY (student_id)
                    REFERENCES Students(student_id)
                    ON DELETE CASCADE
                    ON UPDATE CASCADE,

                FOREIGN KEY (position_id)
                    REFERENCES LeadershipPositions(position_id)
                    ON DELETE RESTRICT
                    ON UPDATE CASCADE,

                FOREIGN KEY (class_id)
                    REFERENCES Classes(class_id)
                    ON DELETE CASCADE
                    ON UPDATE CASCADE
            );
        `);

        console.log("✅ StudentLeadership table created.");


        // ==========================================
        // CREATE INDEXES
        // ==========================================

        await db.exec(`
            CREATE INDEX IF NOT EXISTS
            idx_student_leadership_student
            ON StudentLeadership(student_id);

            CREATE INDEX IF NOT EXISTS
            idx_student_leadership_position
            ON StudentLeadership(position_id);

            CREATE INDEX IF NOT EXISTS
            idx_student_leadership_class
            ON StudentLeadership(class_id);
        `);

        console.log("✅ Leadership indexes created.");

        console.log("🎉 Leadership migration completed successfully.");

    } catch (error) {
        console.error("❌ Leadership migration failed.");
        console.error(error);

    } finally {
        await db.close();
    }
}

migrateLeadership();

