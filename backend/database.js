// ─────────────────────────────────────────────────────────────────────────────
//  DATABASE LAYER  (JSON file — no native binaries needed)
//
//  This simulates a database using a plain JSON file on disk.
//  The pattern is IDENTICAL to a real SQL database:
//    - readDB()  ≈  SELECT
//    - writeDB() ≈  INSERT / UPDATE / DELETE
//
//  The file `students.json` is the "database file" (like students.db in SQLite).
//  It is created automatically with seed data on first run.
// ─────────────────────────────────────────────────────────────────────────────

const fs   = require('fs');
const path = require('path');

const DB_PATH = path.join(__dirname, 'students.json');

// ── Seed data ──────────────────────────────────────────────────────────────────
const SEED = {
  students: [
    { id: 1, name: 'Alice Johnson', age: 20, grade: 'A', subject: 'Mathematics'     },
    { id: 2, name: 'Bob Smith',     age: 21, grade: 'B', subject: 'Physics'          },
    { id: 3, name: 'Carol White',   age: 19, grade: 'A', subject: 'Chemistry'        },
    { id: 4, name: 'David Brown',   age: 22, grade: 'C', subject: 'Biology'          },
    { id: 5, name: 'Eve Davis',     age: 20, grade: 'B', subject: 'Computer Science' },
  ],
  nextId: 6,   // auto-increment counter (like SQLite AUTOINCREMENT)
};

// Create the file if it doesn't exist (first run)
if (!fs.existsSync(DB_PATH)) {
  fs.writeFileSync(DB_PATH, JSON.stringify(SEED, null, 2), 'utf8');
  console.log(`[DB] Created students.json with ${SEED.students.length} seed rows`);
} else {
  const existing = JSON.parse(fs.readFileSync(DB_PATH, 'utf8'));
  console.log(`[DB] Loaded students.json  (${existing.students.length} rows)`);
}

// ── Read / Write helpers ───────────────────────────────────────────────────────
// readDB()   → returns the full in-memory object  { students: [...], nextId }
// writeDB()  → serialises the object back to disk  (persists the change)

function readDB() {
  return JSON.parse(fs.readFileSync(DB_PATH, 'utf8'));
}

function writeDB(data) {
  fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2), 'utf8');
}

module.exports = { readDB, writeDB };
