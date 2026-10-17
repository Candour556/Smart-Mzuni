import { getDatabase } from "../database/connection.js";


// ==========================================
// GET ACTIVE LEADERSHIP FOR A USER
// (used to check CLASS_REP status when
// submitting notices/announcement requests)
// ==========================================

export async function getActiveLeadershipForUser(userId) {
    const db = await getDatabase();

    try {
        return await db.all(`
            SELECT
                sl.leadership_id,
                sl.student_id,
                sl.position_id,
                lp.position_name,
                sl.class_id,

                c.class_name

            FROM StudentLeadership sl

            INNER JOIN LeadershipPositions lp
                ON sl.position_id = lp.position_id

            LEFT JOIN Classes c
                ON sl.class_id = c.class_id

            INNER JOIN Students s
                ON sl.student_id = s.student_id

            WHERE s.user_id = ?

            AND sl.is_active = 1;
        `, userId);

    } finally {
        await db.close();
    }
}


// ==========================================
// GET ALL LEADERSHIP POSITIONS
// ==========================================

export async function getAllLeadershipPositions() {
    const db = await getDatabase();

    try {
        return await db.all(`
            SELECT
                position_id,
                position_name,
                description,
                created_at

            FROM LeadershipPositions

            ORDER BY position_id ASC;
        `);

    } finally {
        await db.close();
    }
}


// ==========================================
// GET ALL STUDENT LEADERS
// ==========================================

export async function getAllStudentLeaders() {
    const db = await getDatabase();

    try {
        return await db.all(`
            SELECT
                sl.leadership_id,

                sl.student_id,
                u.user_id,
                u.registration_number,

                sl.position_id,
                lp.position_name,
                lp.description AS position_description,

                sl.class_id,
                c.class_name,

                s.programme_id,
                p.programme_name,

                f.faculty_id,
                f.faculty_name,

                sl.is_active,
                sl.started_at,
                sl.ended_at

            FROM StudentLeadership sl

            INNER JOIN Students s
                ON sl.student_id = s.student_id

            INNER JOIN Users u
                ON s.user_id = u.user_id

            INNER JOIN LeadershipPositions lp
                ON sl.position_id = lp.position_id

            LEFT JOIN Classes c
                ON sl.class_id = c.class_id

            INNER JOIN Programmes p
                ON s.programme_id = p.programme_id

            INNER JOIN Faculties f
                ON p.faculty_id = f.faculty_id

            ORDER BY sl.leadership_id DESC;
        `);

    } finally {
        await db.close();
    }
}


// ==========================================
// GET STUDENT LEADERSHIP BY ID
// ==========================================

export async function getStudentLeadershipById(leadershipId) {
    const db = await getDatabase();

    try {
        return await db.get(`
            SELECT
                sl.leadership_id,

                sl.student_id,
                u.user_id,
                u.registration_number,

                sl.position_id,
                lp.position_name,
                lp.description AS position_description,

                sl.class_id,
                c.class_name,

                s.programme_id,
                p.programme_name,

                f.faculty_id,
                f.faculty_name,

                sl.is_active,
                sl.started_at,
                sl.ended_at

            FROM StudentLeadership sl

            INNER JOIN Students s
                ON sl.student_id = s.student_id

            INNER JOIN Users u
                ON s.user_id = u.user_id

            INNER JOIN LeadershipPositions lp
                ON sl.position_id = lp.position_id

            LEFT JOIN Classes c
                ON sl.class_id = c.class_id

            INNER JOIN Programmes p
                ON s.programme_id = p.programme_id

            INNER JOIN Faculties f
                ON p.faculty_id = f.faculty_id

            WHERE sl.leadership_id = ?;
        `, leadershipId);

    } finally {
        await db.close();
    }
}


// ==========================================
// CHECK IF POSITION EXISTS
// ==========================================

export async function getLeadershipPositionById(positionId) {
    const db = await getDatabase();

    try {
        return await db.get(`
            SELECT
                position_id,
                position_name,
                description

            FROM LeadershipPositions

            WHERE position_id = ?;
        `, positionId);

    } finally {
        await db.close();
    }
}


// ==========================================
// CHECK STUDENT
// ==========================================

export async function getStudentForLeadership(studentId) {
    const db = await getDatabase();

    try {
        return await db.get(`
            SELECT
                s.student_id,
                s.user_id,
                s.programme_id,
                s.class_id

            FROM Students s

            WHERE s.student_id = ?;
        `, studentId);

    } finally {
        await db.close();
    }
}


// ==========================================
// CREATE STUDENT LEADERSHIP
// ==========================================

export async function createStudentLeadership(
    studentId,
    positionId,
    classId
) {
    const db = await getDatabase();

    try {
        return await db.run(`
            INSERT INTO StudentLeadership (
                student_id,
                position_id,
                class_id
            )

            VALUES (?, ?, ?);
        `,
            studentId,
            positionId,
            classId
        );

    } finally {
        await db.close();
    }
}


// ==========================================
// DELETE STUDENT LEADERSHIP
// ==========================================

export async function deleteStudentLeadership(leadershipId) {
    const db = await getDatabase();

    try {
        return await db.run(`
            DELETE FROM StudentLeadership

            WHERE leadership_id = ?;
        `, leadershipId);

    } finally {
        await db.close();
    }
}