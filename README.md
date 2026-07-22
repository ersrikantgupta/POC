# Full-Stack Architecture Demo — Student Management

A minimal but **complete** 3-tier application showing exactly how data flows from a database through a backend API to a browser UI.

---

## Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────────┐
│                        BROWSER (Tier 3)                             │
│   frontend/index.html + style.css + app.js                          │
│                                                                     │
│   fetch('http://localhost:3000/api/students')  ← JavaScript         │
└────────────────────────┬────────────────────────────────────────────┘
                         │  HTTP request / JSON response
                         │  (CORS header allows this)
┌────────────────────────▼────────────────────────────────────────────┐
│                   NODE.JS / EXPRESS (Tier 2)                        │
│   backend/server.js  ·  backend/routes/students.js                  │
│                                                                     │
│   GET    /api/students        → SELECT * FROM students              │
│   GET    /api/students/:id    → SELECT … WHERE id = ?               │
│   POST   /api/students        → INSERT INTO students …              │
│   PUT    /api/students/:id    → UPDATE students SET … WHERE id = ?  │
│   DELETE /api/students/:id    → DELETE FROM students WHERE id = ?   │
└────────────────────────┬────────────────────────────────────────────┘
                         │  SQL queries (synchronous, in-process)
┌────────────────────────▼────────────────────────────────────────────┐
│                   SQLITE DATABASE (Tier 1)                          │
│   backend/students.db   (single file, auto-created on first run)    │
│                                                                     │
│   CREATE TABLE students (id, name, age, grade, subject)             │
│   5 rows seeded automatically on first start                        │
└─────────────────────────────────────────────────────────────────────┘
```

---

## Project Structure

```
FBC/
├── backend/
│   ├── package.json        — npm dependencies (express, cors, better-sqlite3)
│   ├── server.js           — Express app entry point, middleware, port 3000
│   ├── database.js         — SQLite connection, schema creation, seed data
│   ├── routes/
│   │   └── students.js     — All /api/students route handlers (CRUD)
│   └── students.db         — Auto-created SQLite file (gitignore this)
└── frontend/
    ├── index.html          — Page layout, architecture diagram, form, table
    ├── style.css           — All visual styling
    └── app.js              — All fetch() calls and DOM manipulation
```

---

## Quick Start

### 1 — Start the backend

```bash
cd backend
npm install        # installs express, cors, better-sqlite3
npm start          # starts server on http://localhost:3000
```

Expected output:
```
[DB] Connected to SQLite at: …/students.db
[DB] Seeded 5 sample students.

==============================================
 Student Management Backend  |  port 3000
==============================================
 Available API endpoints:
   GET    http://localhost:3000/api/health
   GET    http://localhost:3000/api/students
   ...
```

### 2 — Open the frontend

Open `frontend/index.html` directly in your browser.

> **Tip:** Use the VS Code "Live Server" extension for auto-reload, or just double-click the file.

---

## Data Flow — Step by Step

### Loading students on page open

```
1. Browser loads index.html
2. app.js runs → calls fetch('http://localhost:3000/api/students')
3. Express receives GET /api/students
4. students.js route runs: db.prepare('SELECT * FROM students').all()
5. SQLite reads students.db and returns rows as a JS array
6. Express sends: res.json({ success: true, count: 5, data: [...] })
7. Browser receives JSON → app.js builds HTML rows → table appears
```

### Adding a student

```
1. User fills the form and clicks "Add Student"
2. app.js collects form values, calls fetch() with method: 'POST'
   and body: JSON.stringify({ name, age, grade, subject })
3. Express receives POST /api/students
4. Route reads req.body (parsed by express.json() middleware)
5. Runs: INSERT INTO students (…) VALUES (?, ?, ?, ?)
6. Returns the newly created row as JSON
7. app.js calls loadStudents() → table refreshes
```

### Deleting a student

```
1. User clicks "Delete" button
2. app.js calls fetch(`/api/students/${id}`, { method: 'DELETE' })
3. Express receives DELETE /api/students/3
4. Route runs: DELETE FROM students WHERE id = 3
5. Returns { success: true }
6. Table refreshes
```

---

## API Reference

| Method | URL | Body | Description |
|--------|-----|------|-------------|
| GET | `/api/health` | — | Server health check |
| GET | `/api/students` | — | All students |
| GET | `/api/students/:id` | — | Single student |
| POST | `/api/students` | `{name, age, grade, subject}` | Create student |
| PUT | `/api/students/:id` | `{name, age, grade, subject}` | Update student |
| DELETE | `/api/students/:id` | — | Delete student |

---

## Key Concepts Demonstrated

| Concept | Where | Why |
|---------|-------|-----|
| **CORS** | `server.js` → `app.use(cors())` | Browser blocks cross-origin requests by default. The `cors` package adds the required HTTP header. |
| **JSON middleware** | `server.js` → `app.use(express.json())` | Automatically parses `Content-Type: application/json` request bodies into `req.body`. |
| **Prepared statements** | `database.js`, `routes/students.js` | Parameterised queries prevent SQL injection. `?` placeholders keep values separate from SQL. |
| **Shared DB connection** | `database.js` exports `db` | One SQLite connection is opened once and reused across all routes — efficient and safe for single-process apps. |
| **REST conventions** | `routes/students.js` | HTTP verb maps to action: GET=read, POST=create, PUT=update, DELETE=remove. |
| **XSS guard** | `frontend/app.js` → `escHtml()` | User-supplied strings are escaped before being set as HTML to prevent cross-site scripting. |
