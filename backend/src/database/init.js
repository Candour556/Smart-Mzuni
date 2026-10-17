import { getDatabase } from "./connection.js";

async function initializeDatabase() {
    const db = await getDatabase();

    console.log("✅ Connected to SQLite.");

    // ==========================================
    // ROLES TABLE
    // ==========================================

    await db.exec(`
        CREATE TABLE IF NOT EXISTS Roles (
            role_id INTEGER PRIMARY KEY AUTOINCREMENT,
            role_name TEXT NOT NULL UNIQUE
        );
    `);

    console.log("✅ Roles table created.");


    // ==========================================
    // REMOVE OLD LECTURER ROLE
    // ==========================================

    await db.run(`
        DELETE FROM Roles
        WHERE role_name = 'Lecturer';
    `);

    console.log("✅ Old Lecturer role removed.");


    // ==========================================
    // RENAME OLD STUDENT LEADER ROLE
    // ==========================================

    await db.run(`
        UPDATE Roles
        SET role_name = 'SRC Member'
        WHERE role_name = 'Student Leader';
    `);

    console.log("✅ Student Leader role renamed to SRC Member.");


    // ==========================================
    // DEFAULT ROLES
    // ==========================================

    await db.exec(`
        INSERT OR IGNORE INTO Roles (role_name)
        VALUES
            ('Student'),
            ('SRC Member'),
            ('Administrator');
    `);

    console.log("✅ Default roles verified.");


    // ==========================================
    // FACULTIES TABLE
    // ==========================================

    await db.exec(`
        CREATE TABLE IF NOT EXISTS Faculties (
            faculty_id INTEGER PRIMARY KEY AUTOINCREMENT,
            faculty_name TEXT NOT NULL UNIQUE
        );
    `);

    console.log("✅ Faculties table created.");


    // ==========================================
    // PROGRAMMES TABLE
    // ==========================================

    await db.exec(`
        CREATE TABLE IF NOT EXISTS Programmes (
            programme_id INTEGER PRIMARY KEY AUTOINCREMENT,
            programme_name TEXT NOT NULL UNIQUE,
            faculty_id INTEGER NOT NULL,

            FOREIGN KEY (faculty_id)
                REFERENCES Faculties(faculty_id)
                ON DELETE RESTRICT
                ON UPDATE CASCADE
        );
    `);

    console.log("✅ Programmes table created.");


    // ==========================================
    // USERS TABLE
    // ==========================================

    await db.exec(`
        CREATE TABLE IF NOT EXISTS Users (
            user_id INTEGER PRIMARY KEY AUTOINCREMENT,

            registration_number TEXT UNIQUE,
            password_hash TEXT NOT NULL,

            role_id INTEGER NOT NULL,

            is_active INTEGER NOT NULL DEFAULT 1
                CHECK (is_active IN (0, 1)),

            created_at DATETIME NOT NULL
                DEFAULT CURRENT_TIMESTAMP,

            updated_at DATETIME
                DEFAULT CURRENT_TIMESTAMP,

            last_login DATETIME,

            FOREIGN KEY (role_id)
                REFERENCES Roles(role_id)
                ON DELETE RESTRICT
                ON UPDATE CASCADE
        );
    `);

    console.log("✅ Users table created.");


    // ==========================================
    // STUDENTS TABLE
    // ==========================================

    await db.exec(`
        CREATE TABLE IF NOT EXISTS Students (
            student_id INTEGER PRIMARY KEY AUTOINCREMENT,

            user_id INTEGER NOT NULL UNIQUE,

            programme_id INTEGER NOT NULL,

            year_of_study INTEGER NOT NULL
                CHECK (year_of_study > 0),

            FOREIGN KEY (user_id)
                REFERENCES Users(user_id)
                ON DELETE CASCADE
                ON UPDATE CASCADE,

            FOREIGN KEY (programme_id)
                REFERENCES Programmes(programme_id)
                ON DELETE RESTRICT
                ON UPDATE CASCADE
        );
    `);

    console.log("✅ Students table created.");


    // ==========================================
    // NOTICES TABLE
    // ==========================================

    await db.exec(`
        CREATE TABLE IF NOT EXISTS Notices (
            notice_id INTEGER PRIMARY KEY AUTOINCREMENT,

            title TEXT NOT NULL,

            content TEXT NOT NULL,

            posted_by INTEGER NOT NULL,

            target_type TEXT NOT NULL
                CHECK (
                    target_type IN (
                        'ALL',
                        'FACULTY',
                        'PROGRAMME'
                    )
                ),

            faculty_id INTEGER,

            programme_id INTEGER,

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
                ON UPDATE CASCADE
        );
    `);

    console.log("✅ Notices table created.");

        // ==========================================
    // ANNOUNCEMENT REQUEST ATTACHMENTS TABLE
    // ==========================================

    await db.exec(`
        CREATE TABLE IF NOT EXISTS AnnouncementRequestAttachments (
            attachment_id INTEGER PRIMARY KEY AUTOINCREMENT,

            request_id INTEGER NOT NULL,

            original_name TEXT NOT NULL,

            stored_name TEXT NOT NULL UNIQUE,

            file_path TEXT NOT NULL,

            mime_type TEXT NOT NULL,

            file_size INTEGER NOT NULL,

            created_at DATETIME NOT NULL
                DEFAULT CURRENT_TIMESTAMP,

            FOREIGN KEY (request_id)
                REFERENCES AnnouncementRequests(request_id)
                ON DELETE CASCADE
                ON UPDATE CASCADE
        );
    `);

    console.log("✅ AnnouncementRequestAttachments table created.");


    // ==========================================
    // NOTICE ATTACHMENTS TABLE
    // ==========================================

    await db.exec(`
        CREATE TABLE IF NOT EXISTS NoticeAttachments (
            attachment_id INTEGER PRIMARY KEY AUTOINCREMENT,

            notice_id INTEGER NOT NULL,

            original_name TEXT NOT NULL,

            stored_name TEXT NOT NULL UNIQUE,

            file_path TEXT NOT NULL,

            mime_type TEXT NOT NULL,

            file_size INTEGER NOT NULL,

            created_at DATETIME NOT NULL
                DEFAULT CURRENT_TIMESTAMP,

            FOREIGN KEY (notice_id)
                REFERENCES Notices(notice_id)
                ON DELETE CASCADE
                ON UPDATE CASCADE
        );
    `);

    console.log("✅ NoticeAttachments table created.");


    // ==========================================
    // CLOSE DATABASE
    // ==========================================

    await db.close();

    console.log("🎉 Database initialized successfully.");
}


// ==========================================
// RUN INITIALIZATION
// ==========================================

initializeDatabase().catch((error) => {
    console.error("❌ Database initialization failed.");
    console.error(error);
});