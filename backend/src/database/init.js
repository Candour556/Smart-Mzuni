import sqlite3 from "sqlite3";
import { open } from "sqlite";

async function initializeDatabase() {
  const db = await open({
    filename: "./src/database/noticeboard.db",
    driver: sqlite3.Database,
  });

  console.log("Connected to SQLite!");

  await db.exec(`
    CREATE TABLE IF NOT EXISTS Faculties (
      faculty_id INTEGER PRIMARY KEY AUTOINCREMENT,
      faculty_name TEXT NOT NULL UNIQUE
    );
  `);

  console.log("Faculties table created.");

   await db.exec(`
  CREATE TABLE IF NOT EXISTS Programmes (
    programme_id INTEGER PRIMARY KEY AUTOINCREMENT,
    programme_name TEXT NOT NULL UNIQUE,
    faculty_id INTEGER NOT NULL,

    FOREIGN KEY (faculty_id)
      REFERENCES Faculties(faculty_id)
  );
`);

console.log("Programmes table created.");

  await db.close();

  console.log("Database initialized successfully!");
}

initializeDatabase().catch((err) => {
  console.error("Database initialization failed:");
  console.error(err);
});

// initializeDatabase();