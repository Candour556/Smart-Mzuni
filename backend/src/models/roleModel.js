

import { getDatabase } from "../database/connection.js";
import { logDatabaseOperation, logError } from "../utils/logger.js";

export async function getAllRoles() {
    const db = await getDatabase();

    const roles = await db.all(`
        SELECT *
        FROM Roles
        ORDER BY role_name;
    `);

    await db.close();

    return roles;
}

export async function getRoleById(id) {
    const db = await getDatabase();

    const role = await db.get(
        `
        SELECT *
        FROM Roles
        WHERE role_id = ?;
        `,
        [id]
    );

    await db.close();

    return role;
}

export async function createRole(roleName) {
    const db = await getDatabase();

    try {
        const result = await db.run(
            `
            INSERT INTO Roles (
                role_name
            )
            VALUES (?);
            `,
            [roleName]
        );
        
        logDatabaseOperation("INSERT", "Roles", { role_name: roleName }, true);
        return result;
    } catch (error) {
        logError("Database error in createRole", { role_name: roleName }, error.message);
        throw error;
    } finally {
        await db.close();
    }
}

export async function updateRole(id, roleName) {
    const db = await getDatabase();

    try {
        const result = await db.run(
            `
            UPDATE Roles
            SET
                role_name = ?
            WHERE role_id = ?;
            `,
            [roleName, id]
        );
        
        logDatabaseOperation("UPDATE", "Roles", { role_id: id, role_name: roleName }, true);
        return result;
    } catch (error) {
        logError("Database error in updateRole", { role_id: id }, error.message);
        throw error;
    } finally {
        await db.close();
    }
}

export async function deleteRole(id) {
    const db = await getDatabase();

    try {
        const result = await db.run(
            `
            DELETE FROM Roles
            WHERE role_id = ?;
            `,
            [id]
        );
        
        logDatabaseOperation("DELETE", "Roles", { role_id: id }, true);
        return result;
    } catch (error) {
        logError("Database error in deleteRole", { role_id: id }, error.message);
        throw error;
    } finally {
        await db.close();
    }
}