import { getDatabase } from "../database/connection.js";


// ==========================================
// GET ALL ANNOUNCEMENT REQUESTS
// ==========================================

export async function getAllAnnouncementRequests() {
    const db = await getDatabase();

    try {
        return await db.all(`
            SELECT
                ar.request_id,

                ar.submitted_by,
                submitter.registration_number
                    AS submitted_by_registration_number,

                ar.title,
                ar.content,

                ar.target_type,

                ar.faculty_id,
                f.faculty_name,

                ar.programme_id,
                p.programme_name,

                ar.class_id,
                c.class_name,

                ar.status,

                ar.reviewed_by,
                reviewer.registration_number
                    AS reviewed_by_registration_number,

                ar.rejection_reason,

                ar.created_notice_id,

                ar.created_at,
                ar.reviewed_at

            FROM AnnouncementRequests ar

            INNER JOIN Users submitter
                ON ar.submitted_by = submitter.user_id

            LEFT JOIN Faculties f
                ON ar.faculty_id = f.faculty_id

            LEFT JOIN Programmes p
                ON ar.programme_id = p.programme_id

            LEFT JOIN Classes c
                ON ar.class_id = c.class_id

            LEFT JOIN Users reviewer
                ON ar.reviewed_by = reviewer.user_id

            ORDER BY
                ar.created_at DESC;
        `);

    } finally {
        await db.close();
    }
}


// ==========================================
// GET ANNOUNCEMENT REQUEST BY ID
// ==========================================

export async function getAnnouncementRequestById(requestId) {
    const db = await getDatabase();

    try {
        return await db.get(`
            SELECT
                ar.request_id,

                ar.submitted_by,
                submitter.registration_number
                    AS submitted_by_registration_number,

                ar.title,
                ar.content,

                ar.target_type,

                ar.faculty_id,
                f.faculty_name,

                ar.programme_id,
                p.programme_name,

                ar.class_id,
                c.class_name,

                ar.status,

                ar.reviewed_by,
                reviewer.registration_number
                    AS reviewed_by_registration_number,

                ar.rejection_reason,

                ar.created_notice_id,

                ar.created_at,
                ar.reviewed_at

            FROM AnnouncementRequests ar

            INNER JOIN Users submitter
                ON ar.submitted_by = submitter.user_id

            LEFT JOIN Faculties f
                ON ar.faculty_id = f.faculty_id

            LEFT JOIN Programmes p
                ON ar.programme_id = p.programme_id

            LEFT JOIN Classes c
                ON ar.class_id = c.class_id

            LEFT JOIN Users reviewer
                ON ar.reviewed_by = reviewer.user_id

            WHERE ar.request_id = ?;
        `, requestId);

    } finally {
        await db.close();
    }
}


// ==========================================
// GET REQUESTS SUBMITTED BY A USER
// ==========================================

export async function getAnnouncementRequestsByUser(userId) {
    const db = await getDatabase();

    try {
        return await db.all(`
            SELECT
                ar.request_id,

                ar.title,
                ar.content,

                ar.target_type,

                ar.faculty_id,
                f.faculty_name,

                ar.programme_id,
                p.programme_name,

                ar.class_id,
                c.class_name,

                ar.status,

                ar.rejection_reason,

                ar.created_notice_id,

                ar.created_at,
                ar.reviewed_at

            FROM AnnouncementRequests ar

            LEFT JOIN Faculties f
                ON ar.faculty_id = f.faculty_id

            LEFT JOIN Programmes p
                ON ar.programme_id = p.programme_id

            LEFT JOIN Classes c
                ON ar.class_id = c.class_id

            WHERE ar.submitted_by = ?

            ORDER BY
                ar.created_at DESC;
        `, userId);

    } finally {
        await db.close();
    }
}


// ==========================================
// CREATE ANNOUNCEMENT REQUEST
// ==========================================

export async function createAnnouncementRequest(
    submittedBy,
    title,
    content,
    targetType,
    facultyId,
    programmeId,
    classId
) {
    const db = await getDatabase();

    try {
        return await db.run(`
            INSERT INTO AnnouncementRequests (
                submitted_by,
                title,
                content,
                target_type,
                faculty_id,
                programme_id,
                class_id
            )
            VALUES (?, ?, ?, ?, ?, ?, ?);
        `,
            submittedBy,
            title,
            content,
            targetType,
            facultyId,
            programmeId,
            classId
        );

    } finally {
        await db.close();
    }
}


// ==========================================
// UPDATE REQUEST STATUS
// ==========================================

export async function updateAnnouncementRequestStatus(
    requestId,
    status,
    reviewedBy,
    rejectionReason = null,
    createdNoticeId = null
) {
    const db = await getDatabase();

    try {
        return await db.run(`
            UPDATE AnnouncementRequests

            SET
                status = ?,
                reviewed_by = ?,
                rejection_reason = ?,
                created_notice_id = ?,
                reviewed_at = CURRENT_TIMESTAMP

            WHERE request_id = ?;
        `,
            status,
            reviewedBy,
            rejectionReason,
            createdNoticeId,
            requestId
        );

    } finally {
        await db.close();
    }
}


// ==========================================
// DELETE ANNOUNCEMENT REQUEST
// ==========================================

export async function deleteAnnouncementRequest(requestId) {
    const db = await getDatabase();

    try {
        return await db.run(`
            DELETE FROM AnnouncementRequests
            WHERE request_id = ?;
        `, requestId);

    } finally {
        await db.close();
    }
}

// ==========================================
// CREATE ANNOUNCEMENT REQUEST ATTACHMENT
// ==========================================

export async function createAnnouncementRequestAttachment(
    requestId,
    originalName,
    storedName,
    filePath,
    mimeType,
    fileSize
) {
    const db = await getDatabase();

    try {
        return await db.run(
            `
            INSERT INTO AnnouncementRequestAttachments (
                request_id,
                original_name,
                stored_name,
                file_path,
                mime_type,
                file_size
            )
            VALUES (?, ?, ?, ?, ?, ?);
            `,
            requestId,
            originalName,
            storedName,
            filePath,
            mimeType,
            fileSize
        );
    } finally {
        await db.close();
    }
}

// ==========================================
// GET ANNOUNCEMENT REQUEST ATTACHMENTS
// ==========================================

export async function getAnnouncementRequestAttachments(requestId) {
    const db = await getDatabase();

    try {
        return await db.all(
            `
            SELECT
                attachment_id,
                request_id,
                original_name,
                stored_name,
                file_path,
                mime_type,
                file_size,
                created_at
            FROM AnnouncementRequestAttachments
            WHERE request_id = ?
            ORDER BY created_at ASC;
            `,
            requestId
        );
    } finally {
        await db.close();
    }
}

// ==========================================
// MOVE ATTACHMENT TO PUBLISHED NOTICE
// ==========================================

export async function createNoticeAttachmentFromRequest(
    noticeId,
    attachment
) {
    const db = await getDatabase();

    try {
        return await db.run(
            `
            INSERT INTO NoticeAttachments (
                notice_id,
                original_name,
                stored_name,
                file_path,
                mime_type,
                file_size
            )
            VALUES (?, ?, ?, ?, ?, ?);
            `,
            noticeId,
            attachment.original_name,
            attachment.stored_name,
            attachment.file_path,
            attachment.mime_type,
            attachment.file_size
        );
    } finally {
        await db.close();
    }
}