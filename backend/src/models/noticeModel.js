import { getDatabase } from "../database/connection.js";

// ==========================================
// GET ALL NOTICES FOR LOGGED-IN USER
// ==========================================

export async function getAllNotices(userId, roleName) {
    const db = await getDatabase();

    try {

        // ==========================================
        // ADMINISTRATOR + SRC MEMBER
        // CAN SEE ALL PUBLISHED NOTICES
        // ==========================================

        if (
            roleName === "Administrator" ||
            roleName === "SRC Member"
        ) {
            return await db.all(`
                SELECT
                    n.notice_id,
                    n.title,
                    n.content,

                    n.posted_by,
                    r.role_name AS posted_by_role_name,

                    n.target_type,

                    n.faculty_id,
                    f.faculty_name,

                    n.programme_id,
                    p.programme_name,

                    n.class_id,
                    c.class_name,

                    n.is_published,
                    n.is_pinned,

                    n.created_at,
                    n.updated_at,
                    n.expires_at,

                    (
                        SELECT COUNT(*)
                        FROM NoticeAttachments na
                        WHERE na.notice_id = n.notice_id
                    ) AS attachment_count

                FROM Notices n

                INNER JOIN Users u
                    ON n.posted_by = u.user_id

                INNER JOIN Roles r
                    ON u.role_id = r.role_id

                LEFT JOIN Faculties f
                    ON n.faculty_id = f.faculty_id

                LEFT JOIN Programmes p
                    ON n.programme_id = p.programme_id

                LEFT JOIN Classes c
                    ON n.class_id = c.class_id

                WHERE n.is_published = 1

                AND (
                    n.expires_at IS NULL
                    OR n.expires_at > CURRENT_TIMESTAMP
                )

                ORDER BY
                    n.is_pinned DESC,
                    n.created_at DESC;
            `);
        }


        // ==========================================
        // STUDENTS
        // ==========================================

        return await db.all(`
            SELECT
                n.notice_id,
                n.title,
                n.content,

                n.posted_by,
                r.role_name AS posted_by_role_name,

                n.target_type,

                n.faculty_id,
                f.faculty_name,

                n.programme_id,
                p.programme_name,

                n.class_id,
                c.class_name,

                n.is_published,
                n.is_pinned,

                n.created_at,
                n.updated_at,
                n.expires_at,

                (
                    SELECT COUNT(*)
                    FROM NoticeAttachments na
                    WHERE na.notice_id = n.notice_id
                ) AS attachment_count

            FROM Notices n

            INNER JOIN Users u
                ON n.posted_by = u.user_id

            INNER JOIN Roles r
                ON u.role_id = r.role_id

            LEFT JOIN Faculties f
                ON n.faculty_id = f.faculty_id

            LEFT JOIN Programmes p
                ON n.programme_id = p.programme_id

            LEFT JOIN Classes c
                ON n.class_id = c.class_id

            INNER JOIN Students s
                ON s.user_id = ?

            INNER JOIN Programmes student_programme
                ON s.programme_id = student_programme.programme_id

            WHERE n.is_published = 1

            AND (
                n.expires_at IS NULL
                OR n.expires_at > CURRENT_TIMESTAMP
            )

            AND (
                n.target_type = 'ALL'

                OR (
                    n.target_type = 'FACULTY'
                    AND n.faculty_id = student_programme.faculty_id
                )

                OR (
                    n.target_type = 'PROGRAMME'
                    AND n.programme_id = s.programme_id
                )

                OR (
                    n.target_type = 'CLASS'
                    AND n.class_id = s.class_id
                )
            )

            ORDER BY
                n.is_pinned DESC,
                n.created_at DESC;
        `, userId);

    } finally {
        await db.close();
    }
}



// ==========================================
// GET ATTACHMENTS FOR A NOTICE
//
// file_path (server disk path) is intentionally
// NOT returned to the client.
// ==========================================

async function fetchNoticeAttachments(db, noticeId) {
  return await db.all(
    `
        SELECT
            attachment_id,
            notice_id,
            original_name,
            stored_name,
            mime_type,
            file_size

        FROM NoticeAttachments

        WHERE notice_id = ?

        ORDER BY attachment_id ASC;
    `,
    noticeId,
  );
}

export async function getNoticeAttachmentById(
    attachmentId,
    userId,
    roleName
) {
    const db = await getDatabase();

    try {
        if (
            roleName === "Administrator" ||
            roleName === "SRC Member"
        ) {
            return await db.get(
                `
                SELECT
                    na.attachment_id,
                    na.notice_id,
                    na.original_name,
                    na.stored_name,
                    na.file_path,
                    na.mime_type,
                    na.file_size
                FROM NoticeAttachments na
                INNER JOIN Notices n
                    ON na.notice_id = n.notice_id
                WHERE na.attachment_id = ?
                AND n.is_published = 1
                AND (
                    n.expires_at IS NULL
                    OR n.expires_at > CURRENT_TIMESTAMP
                );
                `,
                attachmentId
            );
        }

        return await db.get(
            `
            SELECT
                na.attachment_id,
                na.notice_id,
                na.original_name,
                na.stored_name,
                na.file_path,
                na.mime_type,
                na.file_size
            FROM NoticeAttachments na
            INNER JOIN Notices n
                ON na.notice_id = n.notice_id
            INNER JOIN Students s
                ON s.user_id = ?
            INNER JOIN Programmes student_programme
                ON s.programme_id = student_programme.programme_id
            WHERE na.attachment_id = ?
            AND n.is_published = 1
            AND (
                n.expires_at IS NULL
                OR n.expires_at > CURRENT_TIMESTAMP
            )
            AND (
                n.target_type = 'ALL'
                OR (
                    n.target_type = 'FACULTY'
                    AND n.faculty_id = student_programme.faculty_id
                )
                OR (
                    n.target_type = 'PROGRAMME'
                    AND n.programme_id = s.programme_id
                )
                OR (
                    n.target_type = 'CLASS'
                    AND n.class_id = s.class_id
                )
            );
            `,
            userId,
            attachmentId
        );
    } finally {
        await db.close();
    }
}



// ==========================================
// GET NOTICE BY ID
// (includes an `attachments` array)
// ==========================================

export async function getNoticeById(noticeId, userId, roleName) {
  const db = await getDatabase();

  try {
    let notice;

    // ==========================================
    // ADMINISTRATOR + SRC MEMBER
    // CAN VIEW ANY PUBLISHED NOTICE
    // ==========================================

    if (roleName === "Administrator" || roleName === "SRC Member") {
      notice = await db.get(
        `
                SELECT
                    n.notice_id,
                    n.title,
                    n.content,

                    n.posted_by,
                    r.role_name AS posted_by_role_name,

                    n.target_type,

                    n.faculty_id,
                    f.faculty_name,

                    n.programme_id,
                    p.programme_name,

                    n.class_id,
                    c.class_name,

                    n.is_published,
                    n.is_pinned,

                    n.created_at,
                    n.updated_at,
                    n.expires_at

                FROM Notices n

                INNER JOIN Users u
                    ON n.posted_by = u.user_id

                INNER JOIN Roles r
                    ON u.role_id = r.role_id

                LEFT JOIN Faculties f
                    ON n.faculty_id = f.faculty_id

                LEFT JOIN Programmes p
                    ON n.programme_id = p.programme_id

                LEFT JOIN Classes c
                    ON n.class_id = c.class_id

                WHERE n.notice_id = ?

                AND n.is_published = 1

                AND (
                    n.expires_at IS NULL
                    OR n.expires_at > CURRENT_TIMESTAMP
                );
            `,
        noticeId,
      );
    } else {
      // ==========================================
      // STUDENT
      // ==========================================

      notice = await db.get(
        `
                SELECT
                    n.notice_id,
                    n.title,
                    n.content,

                    n.posted_by,
                    r.role_name AS posted_by_role_name,

                    n.target_type,

                    n.faculty_id,
                    f.faculty_name,

                    n.programme_id,
                    p.programme_name,

                    n.class_id,
                    c.class_name,

                    n.is_published,
                    n.is_pinned,

                    n.created_at,
                    n.updated_at,
                    n.expires_at

                FROM Notices n

                INNER JOIN Users u
                    ON n.posted_by = u.user_id

                INNER JOIN Roles r
                    ON u.role_id = r.role_id

                LEFT JOIN Faculties f
                    ON n.faculty_id = f.faculty_id

                LEFT JOIN Programmes p
                    ON n.programme_id = p.programme_id

                LEFT JOIN Classes c
                    ON n.class_id = c.class_id

                INNER JOIN Students s
                    ON s.user_id = ?

                INNER JOIN Programmes student_programme
                    ON s.programme_id = student_programme.programme_id

                WHERE n.notice_id = ?

                AND n.is_published = 1

                AND (
                    n.expires_at IS NULL
                    OR n.expires_at > CURRENT_TIMESTAMP
                )

                AND (
                    -- Everyone
                    n.target_type = 'ALL'

                    -- Faculty
                    OR (
                        n.target_type = 'FACULTY'
                        AND n.faculty_id = student_programme.faculty_id
                    )

                    -- Programme
                    OR (
                        n.target_type = 'PROGRAMME'
                        AND n.programme_id = s.programme_id
                    )

                    -- Class
                    OR (
                        n.target_type = 'CLASS'
                        AND n.class_id = s.class_id
                    )
                );

            `,
        userId,
        noticeId,
      );
    }

    // ==========================================
    // NOT FOUND / NOT VISIBLE
    // ==========================================

    if (!notice) {
      return notice;
    }

    // ==========================================
    // LOAD NOTICE ATTACHMENTS
    // ==========================================

    notice.attachments = await fetchNoticeAttachments(db, notice.notice_id);

    return notice;
  } finally {
    await db.close();
  }
}




// ==========================================
// CREATE NOTICE
// ==========================================

export async function createNotice(
  title,
  content,
  postedBy,
  targetType,
  facultyId,
  programmeId,
  classId,
  isPublished,
  isPinned,
  expiresAt,
) {
  const db = await getDatabase();

  try {
    return await db.run(
      `
            INSERT INTO Notices (
                title,
                content,
                posted_by,
                target_type,
                faculty_id,
                programme_id,
                class_id,
                is_published,
                is_pinned,
                expires_at
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?);
        `,
      title,
      content,
      postedBy,
      targetType,
      facultyId,
      programmeId,
      classId,
      isPublished,
      isPinned,
      expiresAt,
    );
  } finally {
    await db.close();
  }
}

// ==========================================
// UPDATE NOTICE
// ==========================================

export async function updateNotice(
  noticeId,
  title,
  content,
  targetType,
  facultyId,
  programmeId,
  classId,
  isPublished,
  isPinned,
  expiresAt,
) {
  const db = await getDatabase();

  try {
    return await db.run(
      `
            UPDATE Notices
            SET
                title = ?,
                content = ?,
                target_type = ?,
                faculty_id = ?,
                programme_id = ?,
                class_id = ?,
                is_published = ?,
                is_pinned = ?,
                expires_at = ?,
                updated_at = CURRENT_TIMESTAMP

            WHERE notice_id = ?;
        `,
      title,
      content,
      targetType,
      facultyId,
      programmeId,
      classId,
      isPublished,
      isPinned,
      expiresAt,
      noticeId,
    );
  } finally {
    await db.close();
  }
}


export async function deleteNotice(noticeId) {
    const db = await getDatabase();

    try {
        return await db.run(`
            DELETE FROM Notices
            WHERE notice_id = ?
            AND is_published = 1;
        `, noticeId);
    } finally {
        await db.close();
    }
}

// ==========================================
// TOGGLE NOTICE PIN
// ==========================================

export async function toggleNoticePin(noticeId) {
    const db = await getDatabase();

    try {
        const result = await db.run(
            `
                UPDATE Notices
                SET
                    is_pinned = CASE
                        WHEN is_pinned = 1 THEN 0
                        ELSE 1
                    END,
                    updated_at = CURRENT_TIMESTAMP

                WHERE notice_id = ?
                AND is_published = 1;
            `,
            noticeId
        );

        return result;

    } finally {
        await db.close();
    }
}
