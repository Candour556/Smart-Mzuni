import { getDatabase } from "../database/connection.js";
export async function getAllProgrammes() {
    const db = await getDatabase();

    const programmes = await db.all(`
        SELECT *
        FROM Programmes;
    `);

    console.log("Programmes from DB:", programmes);

    await db.close();

    return programmes;
}

export async function getProgrammeById(id) {
    const db = await getDatabase();

    const programme = await db.get(
        `
        SELECT
            p.programme_id,
            p.programme_name,
            f.faculty_name
        FROM Programmes p
        INNER JOIN Faculties f
            ON p.faculty_id = f.faculty_id
        WHERE p.programme_id = ?;
        `,
        [id]
    );

    await db.close();

    return programme;
}

export async function createProgramme(programmeName, facultyId) {
    const db = await getDatabase();

    const result = await db.run(
        `
        INSERT INTO Programmes
        (
            programme_name,
            faculty_id
        )
        VALUES
        (
            ?,
            ?
        );
        `,
        [programmeName, facultyId]
    );

    await db.close();

    return result;
}

export async function updateProgramme(id, programmeName, facultyId) {
    const db = await getDatabase();

    const result = await db.run(
        `
        UPDATE Programmes
        SET
            programme_name = ?,
            faculty_id = ?
        WHERE programme_id = ?;
        `,
        [programmeName, facultyId, id]
    );

    await db.close();

    return result;
}

export async function deleteProgramme(id) {
    const db = await getDatabase();

    const result = await db.run(
        `
        DELETE FROM Programmes
        WHERE programme_id = ?;
        `,
        [id]
    );

    await db.close();

    return result;
}