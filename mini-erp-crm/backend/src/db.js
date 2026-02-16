const sqlite3 = require("sqlite3").verbose();
const path = require("path");

function createDb(dbPath) {
  const resolved = path.resolve(process.cwd(), dbPath);

  const db = new sqlite3.Database(resolved, (err) => {
    if (err) {
      console.error("❌ Erreur DB :", err.message);
    } else {
      console.log("✅ Connecté à SQLite :", resolved);
    }
  });

  db.serialize(() => {
    db.run(`
      CREATE TABLE IF NOT EXISTS items (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        created_at TEXT DEFAULT CURRENT_TIMESTAMP
      )
    `);
  });

  return db;
}

module.exports = { createDb };

