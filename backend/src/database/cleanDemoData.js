
import fs from "fs";
import path from "path";
import { getDatabase } from "./connection.js";

const KEEP_REGISTRATION_NUMBER = "BICT3824";

async function cleanDemoData() {
    let db;
    let attachmentFiles = [];

    try {
        console.log("\n==========================================");
        console.log("   SMART MZUNI DEMO DATA CLEANUP");
        console.log("==========================================\n");

        db = await getDatabase();

        // Make absolutely sure foreign keys are enabled.
        await db.exec("PRAGMA foreign_keys = ON;");

        // --------------------------------------------------
        // 1. FIND USERS THAT WILL BE DELETED
        // --------------------------------------------------

        const demoUsers = await db.all(
            `
            SELECT
                user_id,
                registration_number,
                email,
                role_id
            FROM Users
            WHERE UPPER(registration_number) != UPPER(?)
               OR registration_number IS NULL;
            `,
            KEEP_REGISTRATION_NUMBER
        );

        const protectedUser = await db.get(
            `
            SELECT
                user_id,
                registration_number,
                email,
                role_id
            FROM Users
            WHERE UPPER(registration_number) = UPPER(?);
            `,
            KEEP_REGISTRATION_NUMBER
        );

        if (!protectedUser) {
            throw new Error(
                `Protected account ${KEEP_REGISTRATION_NUMBER} was not found. Cleanup stopped.`
            );
        }

        console.log("🔒 ACCOUNT BEING PROTECTED");
        console.log("------------------------------------------");
        console.log(
            `✓ ${protectedUser.registration_number}`
        );
        console.log(
            `✓ User ID: ${protectedUser.user_id}`
        );
        console.log(
            `✓ Email: ${protectedUser.email || "No email"}`
        );
        console.log();

        if (demoUsers.length === 0) {
            console.log(
                "ℹ️ No other users were found."
            );
            console.log(
                `✓ ${KEEP_REGISTRATION_NUMBER} is the only account.`
            );
            return;
        }

        const demoUserIds = demoUsers.map(
            (user) => user.user_id
        );

        console.log("🗑️ USERS TO BE REMOVED");
        console.log("------------------------------------------");

        for (const user of demoUsers) {
            console.log(
                `• ${user.registration_number || "NO REGISTRATION"}`
            );
        }

        console.log();

        // --------------------------------------------------
        // 2. FIND NOTICES CREATED BY DEMO USERS
        // --------------------------------------------------

        const placeholders = demoUserIds
            .map(() => "?")
            .join(", ");

        const demoNotices = await db.all(
            `
            SELECT
                notice_id,
                title,
                posted_by
            FROM Notices
            WHERE posted_by IN (${placeholders});
            `,
            ...demoUserIds
        );

        // --------------------------------------------------
        // 3. FIND ANNOUNCEMENT REQUESTS FROM DEMO USERS
        // --------------------------------------------------

        const demoRequests = await db.all(
            `
            SELECT
                request_id,
                title,
                submitted_by
            FROM AnnouncementRequests
            WHERE submitted_by IN (${placeholders});
            `,
            ...demoUserIds
        );

        // --------------------------------------------------
        // 4. FIND ATTACHMENT FILES
        // --------------------------------------------------

        if (demoRequests.length > 0) {
            const requestIds = demoRequests.map(
                (request) => request.request_id
            );

            const requestPlaceholders = requestIds
                .map(() => "?")
                .join(", ");

            const requestAttachments = await db.all(
                `
                SELECT
                    attachment_id,
                    file_path,
                    stored_name
                FROM AnnouncementRequestAttachments
                WHERE request_id IN (${requestPlaceholders});
                `,
                ...requestIds
            );

            attachmentFiles.push(
                ...requestAttachments.map(
                    (attachment) => attachment.file_path
                )
            );
        }

        if (demoNotices.length > 0) {
            const noticeIds = demoNotices.map(
                (notice) => notice.notice_id
            );

            const noticePlaceholders = noticeIds
                .map(() => "?")
                .join(", ");

            const noticeAttachments = await db.all(
                `
                SELECT
                    attachment_id,
                    file_path,
                    stored_name
                FROM NoticeAttachments
                WHERE notice_id IN (${noticePlaceholders});
                `,
                ...noticeIds
            );

            attachmentFiles.push(
                ...noticeAttachments.map(
                    (attachment) => attachment.file_path
                )
            );
        }

        // Remove duplicate file paths.
        attachmentFiles = [
            ...new Set(
                attachmentFiles.filter(Boolean)
            ),
        ];

        // --------------------------------------------------
        // 5. SHOW CLEANUP SUMMARY
        // --------------------------------------------------

        console.log("📊 CLEANUP SUMMARY");
        console.log("------------------------------------------");
        console.log(
            `Demo users:              ${demoUsers.length}`
        );
        console.log(
            `Student profiles:        ${demoUsers.length}`
        );
        console.log(
            `Demo notices:            ${demoNotices.length}`
        );
        console.log(
            `Announcement requests:   ${demoRequests.length}`
        );
        console.log(
            `Attachment files:        ${attachmentFiles.length}`
        );
        console.log();

        // --------------------------------------------------
        // 6. START TRANSACTION
        // --------------------------------------------------

        await db.exec("BEGIN TRANSACTION;");

        // --------------------------------------------------
        // 7. DELETE DEMO NOTICES
        //
        // Notices.posted_by uses ON DELETE RESTRICT,
        // so notices must be removed before users.
        // --------------------------------------------------

        if (demoNotices.length > 0) {
            const noticeIds = demoNotices.map(
                (notice) => notice.notice_id
            );

            const noticePlaceholders = noticeIds
                .map(() => "?")
                .join(", ");

            // NoticeAttachments has a foreign key to Notices.
            await db.run(
                `
                DELETE FROM NoticeAttachments
                WHERE notice_id IN (${noticePlaceholders});
                `,
                ...noticeIds
            );

            await db.run(
                `
                DELETE FROM Notices
                WHERE notice_id IN (${noticePlaceholders});
                `,
                ...noticeIds
            );

            console.log(
                `✓ Deleted ${demoNotices.length} demo notice(s)`
            );
        }

        // --------------------------------------------------
        // 8. DELETE DEMO ANNOUNCEMENT REQUESTS
        //
        // AnnouncementRequests.submitted_by uses
        // ON DELETE CASCADE, but we delete explicitly
        // so the cleanup is clear and predictable.
        // --------------------------------------------------

        if (demoRequests.length > 0) {
            const requestIds = demoRequests.map(
                (request) => request.request_id
            );

            const requestPlaceholders = requestIds
                .map(() => "?")
                .join(", ");

            await db.run(
                `
                DELETE FROM AnnouncementRequestAttachments
                WHERE request_id IN (${requestPlaceholders});
                `,
                ...requestIds
            );

            await db.run(
                `
                DELETE FROM AnnouncementRequests
                WHERE request_id IN (${requestPlaceholders});
                `,
                ...requestIds
            );

            console.log(
                `✓ Deleted ${demoRequests.length} announcement request(s)`
            );
        }

        // --------------------------------------------------
        // 9. DELETE DEMO USERS
        //
        // Students and StudentLeadership have ON DELETE
        // CASCADE relationships to Users/Students.
        // --------------------------------------------------

        await db.run(
            `
            DELETE FROM Users
            WHERE user_id IN (${placeholders});
            `,
            ...demoUserIds
        );

        console.log(
            `✓ Deleted ${demoUsers.length} demo user(s)`
        );

        // --------------------------------------------------
        // 10. COMMIT
        // --------------------------------------------------

        await db.exec("COMMIT;");

        console.log(
            "\n✓ Database cleanup committed successfully."
        );

        // --------------------------------------------------
        // 11. DELETE PHYSICAL ATTACHMENT FILES
        // --------------------------------------------------

        if (attachmentFiles.length > 0) {
            console.log(
                "\n🗂️ Removing demo attachment files..."
            );

            for (const filePath of attachmentFiles) {
                try {
                    const absolutePath = path.resolve(
                        filePath
                    );

                    if (fs.existsSync(absolutePath)) {
                        fs.unlinkSync(absolutePath);

                        console.log(
                            `✓ Removed ${path.basename(
                                absolutePath
                            )}`
                        );
                    }
                } catch (fileError) {
                    console.warn(
                        `⚠️ Could not remove attachment file: ${filePath}`
                    );
                    console.warn(
                        fileError.message
                    );
                }
            }
        }

        // --------------------------------------------------
        // 12. VERIFY PROTECTED ACCOUNT
        // --------------------------------------------------

        const remainingProtectedUser =
            await db.get(
                `
                SELECT
                    user_id,
                    registration_number,
                    email
                FROM Users
                WHERE UPPER(registration_number) = UPPER(?);
                `,
                KEEP_REGISTRATION_NUMBER
            );

        const remainingUsers = await db.all(
            `
            SELECT
                user_id,
                registration_number,
                email
            FROM Users
            ORDER BY user_id ASC;
            `
        );

        console.log(
            "\n=========================================="
        );
        console.log(
            "   CLEANUP COMPLETED"
        );
        console.log(
            "=========================================="
        );

        if (remainingProtectedUser) {
            console.log(
                `✓ ${KEEP_REGISTRATION_NUMBER} is still present.`
            );
        } else {
            throw new Error(
                `CRITICAL: ${KEEP_REGISTRATION_NUMBER} was not found after cleanup.`
            );
        }

        console.log(
            `✓ Remaining users: ${remainingUsers.length}`
        );

        console.log("\nREMAINING ACCOUNTS:");
        console.log("------------------------------------------");

        for (const user of remainingUsers) {
            console.log(
                `• ${user.registration_number || "NO REGISTRATION"}`
            );
        }

        console.log(
            "\n🎉 Demo data cleanup finished successfully.\n"
        );
    } catch (error) {
        console.error(
            "\n❌ CLEANUP FAILED"
        );

        console.error(
            error.message
        );

        if (db) {
            try {
                await db.exec("ROLLBACK;");
                console.log(
                    "↩️ Database transaction rolled back."
                );
            } catch (rollbackError) {
                console.error(
                    "❌ Rollback failed:",
                    rollbackError.message
                );
            }
        }

        process.exitCode = 1;
    } finally {
        if (db) {
            await db.close();
        }
    }
}

cleanDemoData();
