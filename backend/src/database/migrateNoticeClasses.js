
import { getDatabase } from "./connection.js";

async function migrateNoticeClasses() {
    const db = await getDatabase();

    try {
        console.log("🔄 Starting Notice Classes migration...");

        // ==========================================
        // CHECK WHETHER MIGRATION IS ALREADY DONE
        // ==========================================

        const tableInfo = await db.all(`
            PRAGMA table_info(Notices);
        `);

        const hasClassId = tableInfo.some(
            column => column.name === "class_id"
        );

        const targetTypeColumn = tableInfo.find(
            column => column.name === "target_type"
        );

        // If class_id already exists, nothing to migrate
        if (hasClassId) {
            console.log("ℹ️ class_id already exists in Notices.");
            console.log("🎉 Notice Classes migration already completed.");
            return;
        }

        // ==========================================
        // CREATE NEW NOTICES TABLE
        // ==========================================

        await db.exec(`
            CREATE TABLE Notices_new (
                notice_id INTEGER PRIMARY KEY AUTOINCREMENT,

                title TEXT NOT NULL,

                content TEXT NOT NULL,

                posted_by INTEGER NOT NULL,

                target_type TEXT NOT NULL
                    CHECK (
                        target_type IN (
                            'ALL',
                            'FACULTY',
                            'PROGRAMME',
                            'CLASS'
                        )
                    ),

                faculty_id INTEGER,

                programme_id INTEGER,

                class_id INTEGER,

                is_published INTEGER NOT NULL DEFAULT 1
                    CHECK (is_published IN (0, 1)),

                is_pinned INTEGER NOT NULL DEFAULT 0
                    CHECK (is_pinned IN (0, 1)),

                created_at DATETIME NOT NULL
                    DEFAULT CURRENT_TIMESTAMP,

                updated_at DATETIME
                    DEFAULT CURRENT_TIMESTAMP,

                expires_at DATETIME,

                FOREIGN KEY (posted_by)
                    REFERENCES Users(user_id)
                    ON DELETE RESTRICT
                    ON UPDATE CASCADE,

                FOREIGN KEY (faculty_id)
                    REFERENCES Faculties(faculty_id)
                    ON DELETE RESTRICT
                    ON UPDATE CASCADE,

                FOREIGN KEY (programme_id)
                    REFERENCES Programmes(programme_id)
                    ON DELETE RESTRICT
                    ON UPDATE CASCADE,

                FOREIGN KEY (class_id)
                    REFERENCES Classes(class_id)
                    ON DELETE RESTRICT
                    ON UPDATE CASCADE
            );
        `);

        console.log("✅ New Notices table created.");


        // ==========================================
        // COPY EXISTING NOTICES
        // ==========================================

        await db.exec(`
            INSERT INTO Notices_new (
                notice_id,
                title,
                content,
                posted_by,
                target_type,
                faculty_id,
                programme_id,
                class_id,
                is_published,
                is_pinned,
                created_at,
                updated_at,
                expires_at
            )
            SELECT
                notice_id,
                title,
                content,
                posted_by,
                target_type,
                faculty_id,
                programme_id,
                NULL,
                is_published,
                is_pinned,
                created_at,
                updated_at,
                expires_at

            FROM Notices;
        `);

        console.log("✅ Existing notices copied safely.");


        // ==========================================
        // REMOVE OLD TABLE
        // ==========================================

        await db.exec(`
            DROP TABLE Notices;
        `);

        console.log("✅ Old Notices table removed.");


        // ==========================================
        // RENAME NEW TABLE
        // ==========================================

        await db.exec(`
            ALTER TABLE Notices_new
            RENAME TO Notices;
        `);

        console.log("✅ New Notices table renamed.");


        // ==========================================
        // VERIFY EXISTING NOTICES
        // ==========================================

        const notices = await db.all(`
            SELECT
                notice_id,
                title,
                target_type,
                faculty_id,
                programme_id,
                class_id

            FROM Notices

            ORDER BY notice_id ASC;
        `);

        console.log(
            `✅ Verified ${notices.length} existing notice(s).`
        );

        console.log("🎉 Notice Classes migration completed successfully.");

    } catch (error) {
        console.error("❌ Notice Classes migration failed.");
        console.error(error);

    } finally {
        await db.close();
    }
}

migrateNoticeClasses();
