import { getDatabase } from "./connection.js";

async function testRoles() {
    const db = await getDatabase();

    const roles = await db.all(`
        SELECT * FROM Roles
    `);

    console.log(roles);

    await db.close();
}

testRoles();