import { getDatabase } from "./connection.js";

async function testFaculties() {
    const db = await getDatabase();

    const faculties = await db.all(`
        SELECT * FROM Faculties
    `);

    console.log(faculties);

    await db.close();
}

testFaculties();