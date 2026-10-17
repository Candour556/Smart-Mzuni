import { getDatabase } from "./connection.js";

/**
 * SMART MZUNI DATABASE INITIALIZATION
 *
 * This script orchestrates all database setup and migrations.
 * Run this ONCE when setting up a new instance.
 *
 * Usage: node src/database/initializeDatabase.js
 */

async function initializeDatabase() {
  console.log("🚀 Starting Smart Mzuni Database Initialization...\n");

  let db;

  try {
    db = await getDatabase();

    console.log("✅ Connected to SQLite database.\n");

    // ==========================================
    // PHASE 1: CORE TABLES
    // ==========================================
    console.log("📋 PHASE 1: Creating core tables...\n");

    // Roles Table
    await db.exec(`
            CREATE TABLE IF NOT EXISTS Roles (
                role_id INTEGER PRIMARY KEY AUTOINCREMENT,
                role_name TEXT NOT NULL UNIQUE
            );
        `);

    console.log("  ✅ Roles table created");

    // Clean up old roles
    await db.run(`
            DELETE FROM Roles
            WHERE role_name = 'Lecturer';
        `);

    console.log("  ✅ Removed legacy Lecturer role");

    // Update old role names
    await db.run(`
            UPDATE Roles
            SET role_name = 'SRC Member'
            WHERE role_name = 'Student Leader';
        `);

    console.log("  ✅ Updated legacy role names");

    // Seed default roles
    await db.exec(`
            INSERT OR IGNORE INTO Roles (role_name)
            VALUES
                ('Student'),
                ('SRC Member'),
                ('Administrator');
        `);

    console.log(
      "  ✅ Default roles verified (Student, SRC Member, Administrator)\n",
    );

    // Faculties Table
    await db.exec(`
            CREATE TABLE IF NOT EXISTS Faculties (
                faculty_id INTEGER PRIMARY KEY AUTOINCREMENT,
                faculty_name TEXT NOT NULL UNIQUE
            );
        `);

    console.log("  ✅ Faculties table created");

    // Programmes Table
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

    console.log("  ✅ Programmes table created");

    // ==========================================
    // USERS TABLE
    // ==========================================

    await db.exec(`
    CREATE TABLE IF NOT EXISTS Users (
        user_id INTEGER PRIMARY KEY AUTOINCREMENT,

        registration_number TEXT UNIQUE,
        password_hash TEXT NOT NULL,

        role_id INTEGER NOT NULL,

        email TEXT UNIQUE,

        email_verified INTEGER NOT NULL DEFAULT 0
            CHECK (email_verified IN (0, 1)),

        verification_token TEXT,

        verification_expires_at DATETIME,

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

    console.log("  ✅ Users table created");

    // ==========================================
    // USERS TABLE MIGRATION
    // ==========================================

    const userColumns = await db.all(`
    PRAGMA table_info(Users);
`);

    const existingUserColumns = userColumns.map((column) => column.name);

    if (!existingUserColumns.includes("email")) {
      await db.exec(`
        ALTER TABLE Users
        ADD COLUMN email TEXT;
    `);
    }

    if (!existingUserColumns.includes("email_verified")) {
      await db.exec(`
        ALTER TABLE Users
        ADD COLUMN email_verified INTEGER NOT NULL DEFAULT 0
            CHECK (email_verified IN (0, 1));
    `);
    }

    if (!existingUserColumns.includes("verification_token")) {
      await db.exec(`
        ALTER TABLE Users
        ADD COLUMN verification_token TEXT;
    `);
    }

    if (!existingUserColumns.includes("verification_expires_at")) {
      await db.exec(`
        ALTER TABLE Users
        ADD COLUMN verification_expires_at DATETIME;
    `);
    }

    await db.exec(`
    CREATE UNIQUE INDEX IF NOT EXISTS idx_users_email
    ON Users(email);
`);

    // ==========================================
    // GRANDFATHER PRE-MIGRATION ACCOUNTS
    // ==========================================
    // Any account that already existed before this migration
    // (i.e. has no email set yet, because the column is new)
    // was created under the old rules and could already log in.
    // Don't lock those accounts out — treat them as verified/active.

    await db.exec(`
    UPDATE Users
    SET
        email_verified = 1,
        is_active = 1
    WHERE
        email IS NULL
        AND email_verified = 0;
`);

    // Mzuni Student Registry Table
    //
    // This table represents the trusted list of valid
    // Mzuzu University student registration numbers.
    //
    // For development, test registration numbers can be
    // inserted here. Later, the official Mzuni registry
    // can be imported into this table.

    await db.exec(`
            CREATE TABLE IF NOT EXISTS MzuniStudentRegistry (
                registry_id INTEGER PRIMARY KEY AUTOINCREMENT,

                registration_number TEXT NOT NULL UNIQUE,

                is_active INTEGER NOT NULL DEFAULT 1
                    CHECK (is_active IN (0, 1)),

                created_at DATETIME NOT NULL
                    DEFAULT CURRENT_TIMESTAMP,

                updated_at DATETIME
                    DEFAULT CURRENT_TIMESTAMP
            );
        `);

    console.log("  ✅ MzuniStudentRegistry table created\n");

    // ==========================================
    // PHASE 2: CLASSES (MIGRATION)
    // ==========================================
    console.log("📋 PHASE 2: Setting up Classes...\n");

    // Students Table
    // Created before Classes so the database structure
    // can be established before the class_id migration.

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

    console.log("  ✅ Students table created");

    // Classes Table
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

    console.log("  ✅ Classes table created");

    // Add class_id to Students if not exists
    const studentsColumns = await db.all(`
            PRAGMA table_info(Students);
        `);

    const classIdExists = studentsColumns.some(
      (col) => col.name === "class_id",
    );

    if (!classIdExists) {
      await db.exec(`
                ALTER TABLE Students
                ADD COLUMN class_id INTEGER
                REFERENCES Classes(class_id)
                ON DELETE RESTRICT
                ON UPDATE CASCADE;
            `);

      console.log("  ✅ Added class_id column to Students table\n");
    } else {
      console.log("  ℹ️  class_id already exists in Students table\n");
    }

    // ==========================================
    // PHASE 3: NOTICES
    // ==========================================
    console.log("📋 PHASE 3: Setting up Notices...\n");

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

    console.log("  ✅ Notices table created\n");

    // ==========================================
    // PHASE 4: LEADERSHIP (MIGRATION)
    // ==========================================
    console.log("📋 PHASE 4: Setting up Leadership...\n");

    // Leadership Positions Table
    await db.exec(`
            CREATE TABLE IF NOT EXISTS LeadershipPositions (
                position_id INTEGER PRIMARY KEY AUTOINCREMENT,

                position_name TEXT NOT NULL UNIQUE,

                description TEXT,

                created_at DATETIME NOT NULL
                    DEFAULT CURRENT_TIMESTAMP
            );
        `);

    console.log("  ✅ LeadershipPositions table created");

    // Seed default positions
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

    console.log("  ✅ Default leadership positions seeded (SRC, CLASS_REP)");

    // Student Leadership Table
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

    console.log("  ✅ StudentLeadership table created");

    // Create Leadership Indexes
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

    console.log("  ✅ Leadership indexes created\n");

    // ==========================================
    // PHASE 5: ANNOUNCEMENT REQUESTS (MIGRATION)
    // ==========================================
    console.log("📋 PHASE 5: Setting up Announcement Requests...\n");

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

    console.log("  ✅ AnnouncementRequests table created");

    // Create Announcement Request Indexes
    await db.exec(`
            CREATE INDEX IF NOT EXISTS
            idx_announcement_requests_status
            ON AnnouncementRequests(status);

            CREATE INDEX IF NOT EXISTS
            idx_announcement_requests_submitted_by
            ON AnnouncementRequests(submitted_by);
        `);

    console.log("  ✅ Announcement request indexes created\n");

    // ==========================================
    // COMPLETION
    // ==========================================

    // ==========================================
    // PHASE 6: ANNOUNCEMENT ATTACHMENTS
    // ==========================================

    console.log("📋 PHASE 6: Setting up Announcement Attachments...\n");

    // ==========================================
    // ANNOUNCEMENT REQUEST ATTACHMENTS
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

    console.log("  ✅ AnnouncementRequestAttachments table created");

    // ==========================================
    // NOTICE ATTACHMENTS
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

    console.log("  ✅ NoticeAttachments table created");

    // ==========================================
    // ATTACHMENT INDEXES
    // ==========================================

    await db.exec(`
    CREATE INDEX IF NOT EXISTS
    idx_announcement_request_attachments_request
    ON AnnouncementRequestAttachments(request_id);

    CREATE INDEX IF NOT EXISTS
    idx_notice_attachments_notice
    ON NoticeAttachments(notice_id);
`);

    console.log("  ✅ Attachment indexes created\n");

    console.log("=".repeat(60));
    console.log("🎉 Database initialization completed successfully!");
    console.log("=".repeat(60));

    console.log("\n📊 Database Summary:");

    console.log(
      "  • 6 Core Tables: Roles, Faculties, Programmes, Users, Students, MzuniStudentRegistry",
    );

    console.log("  • 7 Feature Tables: Classes, Notices, LeadershipPositions,");

    console.log(
      "                      StudentLeadership, AnnouncementRequests,",
    );

    console.log(
      "                      AnnouncementRequestAttachments, NoticeAttachments",
    );

    console.log("  • 3 Roles: Student, SRC Member, Administrator");

    console.log("  • 2 Leadership Positions: SRC, CLASS_REP");

    console.log("\n✨ Next steps:");

    console.log("  1. Run: npm run seed (optional - add test data)");

    console.log("  2. Run: npm run dev (start development server)\n");
  } catch (error) {
    console.error("\n❌ Database initialization failed!");

    console.error(error);

    process.exit(1);
  } finally {
    if (db) {
      await db.close();
    }
  }
}

// Run initialization
initializeDatabase();
