import { getDatabase } from "../database/connection.js";
import { logDatabaseOperation, logError } from "../utils/logger.js";


// ==========================================
// GET ALL STUDENTS
// ==========================================

export async function getAllStudents() {
    const db = await getDatabase();

    try {
        return await db.all(`
            SELECT
                s.student_id,
                u.user_id,
                u.registration_number,

                s.programme_id,
                p.programme_name,

                f.faculty_id,
                f.faculty_name,

                s.class_id,
                c.class_name,

                s.year_of_study,

                u.is_active,
                u.created_at,
                u.last_login

            FROM Students s

            INNER JOIN Users u
                ON s.user_id = u.user_id

            INNER JOIN Programmes p
                ON s.programme_id = p.programme_id

            INNER JOIN Faculties f
                ON p.faculty_id = f.faculty_id

            LEFT JOIN Classes c
                ON s.class_id = c.class_id

            ORDER BY s.student_id DESC;
        `);

    } finally {
        await db.close();
    }
}


// ==========================================
// GET STUDENT BY ID
// ==========================================

export async function getStudentById(studentId) {
    const db = await getDatabase();

    try {
        return await db.get(`
            SELECT
                s.student_id,
                u.user_id,
                u.registration_number,

                s.programme_id,
                p.programme_name,

                f.faculty_id,
                f.faculty_name,

                s.class_id,
                c.class_name,

                s.year_of_study,

                u.is_active,
                u.created_at,
                u.last_login

            FROM Students s

            INNER JOIN Users u
                ON s.user_id = u.user_id

            INNER JOIN Programmes p
                ON s.programme_id = p.programme_id

            INNER JOIN Faculties f
                ON p.faculty_id = f.faculty_id

            LEFT JOIN Classes c
                ON s.class_id = c.class_id

            WHERE s.student_id = ?;
        `, studentId);

    } finally {
        await db.close();
    }
}


// ==========================================
// GET STUDENT BY USER ID
// ==========================================

export async function getStudentByUserId(userId) {
    const db = await getDatabase();

    try {
        return await db.get(`
            SELECT
                s.student_id,
                u.user_id,
                u.registration_number,

                s.programme_id,
                p.programme_name,

                f.faculty_id,
                f.faculty_name,

                s.class_id,
                c.class_name,

                s.year_of_study,

                u.is_active,
                u.created_at,
                u.last_login

            FROM Students s

            INNER JOIN Users u
                ON s.user_id = u.user_id

            INNER JOIN Programmes p
                ON s.programme_id = p.programme_id

            INNER JOIN Faculties f
                ON p.faculty_id = f.faculty_id

            LEFT JOIN Classes c
                ON s.class_id = c.class_id

            WHERE s.user_id = ?;
        `, userId);

    } finally {
        await db.close();
    }
}


// ==========================================
// GET STUDENT BY REGISTRATION NUMBER
// ==========================================

export async function getStudentByRegistrationNumber(
    registrationNumber
) {
    const db = await getDatabase();

    try {
        return await db.get(`
            SELECT
                s.student_id,
                u.user_id,
                u.registration_number,

                s.programme_id,
                p.programme_name,

                f.faculty_id,
                f.faculty_name,

                s.class_id,
                c.class_name,

                s.year_of_study,

                u.is_active,
                u.created_at,
                u.last_login

            FROM Students s

            INNER JOIN Users u
                ON s.user_id = u.user_id

            INNER JOIN Programmes p
                ON s.programme_id = p.programme_id

            INNER JOIN Faculties f
                ON p.faculty_id = f.faculty_id

            LEFT JOIN Classes c
                ON s.class_id = c.class_id

            WHERE u.registration_number = ?;
        `, registrationNumber);

    } finally {
        await db.close();
    }
}


// ==========================================
// GET CLASSMATES
// (other students sharing the same class_id)
// ==========================================

export async function getClassmates(classId, excludeUserId) {
    const db = await getDatabase();

    try {
        return await db.all(`
            SELECT
                s.student_id,
                u.registration_number,
                s.year_of_study

            FROM Students s

            INNER JOIN Users u
                ON s.user_id = u.user_id

            WHERE s.class_id = ?

            AND u.user_id != ?

            ORDER BY u.registration_number;
        `, classId, excludeUserId);

    } finally {
        await db.close();
    }
}


// ==========================================
// GET STUDENTS BY PROGRAMME
// (used for "My Programme" stats)
// ==========================================

export async function getStudentsByProgramme(programmeId) {
    const db = await getDatabase();

    try {
        return await db.all(`
            SELECT
                s.student_id,
                u.registration_number,
                s.year_of_study,
                c.class_name

            FROM Students s

            INNER JOIN Users u
                ON s.user_id = u.user_id

            LEFT JOIN Classes c
                ON s.class_id = c.class_id

            WHERE s.programme_id = ?

            ORDER BY s.year_of_study, u.registration_number;
        `, programmeId);

    } finally {
        await db.close();
    }
}


// ==========================================
// CREATE STUDENT
// ==========================================

export async function createStudent(
    userId,
    programmeId,
    yearOfStudy,
    classId = null
) {
    const db = await getDatabase();

    try {
        const result = await db.run(`
            INSERT INTO Students (
                user_id,
                programme_id,
                year_of_study,
                class_id
            )
            VALUES (?, ?, ?, ?);
        `,
            userId,
            programmeId,
            yearOfStudy,
            classId
        );

        logDatabaseOperation(
            "INSERT",
            "Students",
            {
                user_id: userId,
                programme_id: programmeId,
                year_of_study: yearOfStudy,
                class_id: classId
            },
            true
        );

        return result;

    } catch (error) {
        logError(
            "Database error in createStudent",
            { user_id: userId },
            error.message
        );

        throw error;

    } finally {
        await db.close();
    }
}


// ==========================================
// UPDATE STUDENT
// ==========================================

export async function updateStudent(
    studentId,
    programmeId,
    yearOfStudy,
    classId = null
) {
    const db = await getDatabase();

    try {
        const result = await db.run(`
            UPDATE Students
            SET
                programme_id = ?,
                year_of_study = ?,
                class_id = ?

            WHERE student_id = ?;
        `,
            programmeId,
            yearOfStudy,
            classId,
            studentId
        );

        logDatabaseOperation(
            "UPDATE",
            "Students",
            {
                student_id: studentId,
                programme_id: programmeId,
                year_of_study: yearOfStudy,
                class_id: classId
            },
            true
        );

        return result;

    } catch (error) {
        logError(
            "Database error in updateStudent",
            { student_id: studentId },
            error.message
        );

        throw error;

    } finally {
        await db.close();
    }
}


// ==========================================
// DELETE STUDENT
// ==========================================

export async function deleteStudent(studentId) {
    const db = await getDatabase();

    try {
        const result = await db.run(`
            DELETE FROM Students
            WHERE student_id = ?;
        `, studentId);

        logDatabaseOperation("DELETE", "Students", { student_id: studentId }, true);
        return result;

    } catch (error) {
        logError("Database error in deleteStudent", { student_id: studentId }, error.message);
        throw error;
    } finally {
        await db.close();
    }
}