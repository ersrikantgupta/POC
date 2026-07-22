// ─────────────────────────────────────────────────────────────────────────────
//  ROUTES  /api/students
//
//  Each function:
//   1. Receives an HTTP request from the frontend
//   2. Reads / modifies the JSON "database" file
//   3. Sends a JSON response back to the frontend
//
//  Pattern:  Frontend → HTTP request → Route handler → readDB/writeDB → JSON response
//
//  readDB()  ≈  SELECT   (reads the file from disk)
//  writeDB() ≈  INSERT / UPDATE / DELETE  (writes updated data back to disk)
// ─────────────────────────────────────────────────────────────────────────────

const express          = require('express');
const router           = express.Router();
const { readDB, writeDB } = require('../database');   // JSON file helpers

// ── GET /api/students  →  return ALL students ─────────────────────────────────
router.get('/', (req, res) => {
  const db = readDB();
  console.log(`[API] GET /api/students  → returned ${db.students.length} row(s)`);
  res.json({ success: true, count: db.students.length, data: db.students });
});

// ── GET /api/students/:id  →  return ONE student ──────────────────────────────
router.get('/:id', (req, res) => {
  const db      = readDB();
  const student = db.students.find(s => s.id === Number(req.params.id));
  if (!student) {
    return res.status(404).json({ success: false, message: 'Student not found' });
  }
  console.log(`[API] GET /api/students/${req.params.id}  → ${student.name}`);
  res.json({ success: true, data: student });
});

// ── POST /api/students  →  CREATE a new student ───────────────────────────────
router.post('/', (req, res) => {
  const { name, age, grade, subject } = req.body;

  // Basic input validation at the API boundary
  if (!name || !age || !grade || !subject) {
    return res.status(400).json({ success: false, message: 'All fields required: name, age, grade, subject' });
  }

  const db         = readDB();
  const newStudent = { id: db.nextId, name, age: Number(age), grade, subject };

  db.students.push(newStudent);
  db.nextId += 1;
  writeDB(db);   // persist to disk

  console.log(`[API] POST /api/students  → created id=${newStudent.id} (${newStudent.name})`);
  res.status(201).json({ success: true, data: newStudent });
});

// ── PUT /api/students/:id  →  UPDATE an existing student ─────────────────────
router.put('/:id', (req, res) => {
  const { name, age, grade, subject } = req.body;
  const db    = readDB();
  const index = db.students.findIndex(s => s.id === Number(req.params.id));

  if (index === -1) {
    return res.status(404).json({ success: false, message: 'Student not found' });
  }

  db.students[index] = { ...db.students[index], name, age: Number(age), grade, subject };
  writeDB(db);

  console.log(`[API] PUT /api/students/${req.params.id}  → updated (${db.students[index].name})`);
  res.json({ success: true, data: db.students[index] });
});

// ── DELETE /api/students/:id  →  DELETE a student ────────────────────────────
router.delete('/:id', (req, res) => {
  const db      = readDB();
  const index   = db.students.findIndex(s => s.id === Number(req.params.id));

  if (index === -1) {
    return res.status(404).json({ success: false, message: 'Student not found' });
  }

  const [removed] = db.students.splice(index, 1);
  writeDB(db);

  console.log(`[API] DELETE /api/students/${req.params.id}  → deleted (${removed.name})`);
  res.json({ success: true, message: `Student "${removed.name}" deleted` });
});

module.exports = router;
