import { getDatabase } from "../database/connection.js";
import { logDatabaseOperation, logError } from "../utils/logger.js";

export async function getAllFaculties() {
    const db = await getDatabase();

    const faculties = await db.all(`
        SELECT *
        FROM Faculties
        ORDER BY faculty_name;
    `);

    await db.close();

    return faculties;
}

export async function getFacultyById(id) {
    const db = await getDatabase();

    const faculty = await db.get(
        `
        SELECT *
        FROM Faculties
        WHERE faculty_id = ?;
        `,
        [id]
    );

    await db.close();

    return faculty;
}

export async function createFaculty(facultyName) {
    const db = await getDatabase();

    try {
        const result = await db.run(
            `
            INSERT INTO Faculties (faculty_name)
            VALUES (?);
            `,
            [facultyName]
        );

        logDatabaseOperation("INSERT", "Faculties", { faculty_name: facultyName }, true);
        return result;
    } catch (error) {
        logError("Database error in createFaculty", { faculty_name: facultyName }, error.message);
        throw error;
    } finally {
        await db.close();
    }
}

export async function updateFaculty(id, facultyName) {
    const db = await getDatabase();

    try {
        const result = await db.run(
            `
            UPDATE Faculties
            SET faculty_name = ?
            WHERE faculty_id = ?;
            `,
            [facultyName, id]
        );

        logDatabaseOperation("UPDATE", "Faculties", { faculty_id: id, faculty_name: facultyName }, true);
        return result;
    } catch (error) {
        logError("Database error in updateFaculty", { faculty_id: id }, error.message);
        throw error;
    } finally {
        await db.close();
    }
}
export async function deleteFaculty(id) {
    const db = await getDatabase();

    try {
        const result = await db.run(
            `
            DELETE FROM Faculties
            WHERE faculty_id = ?;
            `,
            [id]
        );

        logDatabaseOperation("DELETE", "Faculties", { faculty_id: id }, true);
        return result;
    } catch (error) {
        logError("Database error in deleteFaculty", { faculty_id: id }, error.message);
        throw error;
    } finally {
        await db.close();
    }
}