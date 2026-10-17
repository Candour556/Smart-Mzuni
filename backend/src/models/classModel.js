import { getDatabase } from "../database/connection.js";


// ==========================================
// GET ALL CLASSES
// ==========================================

export async function getAllClasses() {
    const db = await getDatabase();

    try {
        return await db.all(`
            SELECT
                c.class_id,
                c.class_name,

                c.programme_id,
                p.programme_name,

                f.faculty_id,
                f.faculty_name,

                c.year_of_study,
                c.created_at

            FROM Classes c

            INNER JOIN Programmes p
                ON c.programme_id = p.programme_id

            INNER JOIN Faculties f
                ON p.faculty_id = f.faculty_id

            ORDER BY
                f.faculty_name,
                p.programme_name,
                c.year_of_study;
        `);

    } finally {
        await db.close();
    }
}


// ==========================================
// GET CLASS BY ID
// ==========================================

export async function getClassById(classId) {
    const db = await getDatabase();

    try {
        return await db.get(`
            SELECT
                c.class_id,
                c.class_name,

                c.programme_id,
                p.programme_name,

                f.faculty_id,
                f.faculty_name,

                c.year_of_study,
                c.created_at

            FROM Classes c

            INNER JOIN Programmes p
                ON c.programme_id = p.programme_id

            INNER JOIN Faculties f
                ON p.faculty_id = f.faculty_id

            WHERE c.class_id = ?;
        `, classId);

    } finally {
        await db.close();
    }
}


// ==========================================
// GET CLASSES BY PROGRAMME
// ==========================================

export async function getClassesByProgramme(programmeId) {
    const db = await getDatabase();

    try {
        return await db.all(`
            SELECT
                c.class_id,
                c.class_name,

                c.programme_id,
                p.programme_name,

                f.faculty_id,
                f.faculty_name,

                c.year_of_study,
                c.created_at

            FROM Classes c

            INNER JOIN Programmes p
                ON c.programme_id = p.programme_id

            INNER JOIN Faculties f
                ON p.faculty_id = f.faculty_id

            WHERE c.programme_id = ?

            ORDER BY c.year_of_study;
        `, programmeId);

    } finally {
        await db.close();
    }
}


// ==========================================
// GET CLASS BY PROGRAMME AND YEAR
// (used to auto-assign a student's class)
// ==========================================

export async function getClassByProgrammeAndYear(
    programmeId,
    yearOfStudy
) {
    const db = await getDatabase();

    try {
        return await db.get(`
            SELECT
                class_id,
                class_name,
                programme_id,
                year_of_study
            FROM Classes
            WHERE programme_id = ?
            AND year_of_study = ?;
        `, programmeId, yearOfStudy);

    } finally {
        await db.close();
    }
}


// ==========================================
// CREATE CLASS
// ==========================================

export async function createClass(
    className,
    programmeId,
    yearOfStudy
) {
    const db = await getDatabase();

    try {
        return await db.run(`
            INSERT INTO Classes (
                class_name,
                programme_id,
                year_of_study
            )
            VALUES (?, ?, ?);
        `,
            className,
            programmeId,
            yearOfStudy
        );

    } finally {
        await db.close();
    }
}


// ==========================================
// UPDATE CLASS
// ==========================================

export async function updateClass(
    classId,
    className,
    programmeId,
    yearOfStudy
) {
    const db = await getDatabase();

    try {
        return await db.run(`
            UPDATE Classes
            SET
                class_name = ?,
                programme_id = ?,
                year_of_study = ?

            WHERE class_id = ?;
        `,
            className,
            programmeId,
            yearOfStudy,
            classId
        );

    } finally {
        await db.close();
    }
}


// ==========================================
// DELETE CLASS
// ==========================================

export async function deleteClass(classId) {
    const db = await getDatabase();

    try {
        return await db.run(`
            DELETE FROM Classes
            WHERE class_id = ?;
        `, classId);

    } finally {
        await db.close();
    }
}