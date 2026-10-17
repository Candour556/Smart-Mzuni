import sqlite3 from "sqlite3";
import { open } from "sqlite";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// database.js is inside src/database/
// Therefore noticeboard.db is in the same directory.
const databasePath = path.join(__dirname, "noticeboard.db");

export async function getDatabase() {
    const db = await open({
        filename: databasePath,
        driver: sqlite3.Database
    });

    await db.exec("PRAGMA foreign_keys = ON;");

    return db;
}