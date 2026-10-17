import { getDatabase } from "./connection.js";

async function migrateAnnouncementRequests() {
    const db = await getDatabase();

    try {
        console.log("🔄 Starting Announcement Requests migration...");

        await db.exec(`
            CREATE TABLE IF NOT EXISTS AnnouncementRequests (
                request_id INTEGER PRIMARY KEY AUTOINCREMENT,

                submitted_by INTEGER NOT NULL,

                title TEXT NOT NULL,

                content TEXT NOT NULL,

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

                status TEXT NOT NULL DEFAULT 'PENDING'
                    CHECK (
                        status IN (
                            'PENDING',
                            'APPROVED',
                            'REJECTED'
                        )
                    ),

                reviewed_by INTEGER,

                rejection_reason TEXT,

                created_notice_id INTEGER,

                created_at DATETIME DEFAULT CURRENT_TIMESTAMP,

                reviewed_at DATETIME,

                FOREIGN KEY (submitted_by)
                    REFERENCES Users(user_id)
                    ON DELETE CASCADE,

                FOREIGN KEY (faculty_id)
                    REFERENCES Faculties(faculty_id)
                    ON DELETE SET NULL,

                FOREIGN KEY (programme_id)
                    REFERENCES Programmes(programme_id)
                    ON DELETE SET NULL,

                FOREIGN KEY (class_id)
                    REFERENCES Classes(class_id)
                    ON DELETE SET NULL,

                FOREIGN KEY (reviewed_by)
                    REFERENCES Users(user_id)
                    ON DELETE SET NULL,

                FOREIGN KEY (created_notice_id)
                    REFERENCES Notices(notice_id)
                    ON DELETE SET NULL
            );
        `);

        console.log("✅ AnnouncementRequests table created.");

        await db.exec(`
            CREATE INDEX IF NOT EXISTS
            idx_announcement_requests_status
            ON AnnouncementRequests(status);
        `);

        await db.exec(`
            CREATE INDEX IF NOT EXISTS
            idx_announcement_requests_submitted_by
            ON AnnouncementRequests(submitted_by);
        `);

        console.log("✅ Announcement request indexes created.");

        console.log(
            "🎉 Announcement Requests migration completed successfully."
        );

    } catch (error) {

        console.error(
            "❌ Announcement Requests migration failed:",
            error
        );

    } finally {
        await db.close();
    }
}

migrateAnnouncementRequests();