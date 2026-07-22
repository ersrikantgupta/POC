// ─────────────────────────────────────────────────────────────────────────────
//  FRONTEND LOGIC  (Vanilla JS)
//
//  Flow for every UI action:
//   1. User interacts with the page (button click, form submit)
//   2. JS calls fetch() → HTTP request → Express backend (port 3000)
//   3. Backend queries SQLite → returns JSON
//   4. JS reads the JSON and updates the DOM (no page reload)
//
//  This is the standard Single-Page-App pattern without any framework.
// ─────────────────────────────────────────────────────────────────────────────

const API = 'http://localhost:3000/api';   // ← backend base URL

// ── DOM references ─────────────────────────────────────────────────────────────
const dot        = document.getElementById('statusDot');
const statusText = document.getElementById('statusText');
const countBadge = document.getElementById('studentCount');
const tbody      = document.getElementById('studentBody');
const form       = document.getElementById('addForm');

// ── Toast helper ───────────────────────────────────────────────────────────────
function toast(msg, type = 'success') {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.className   = `show ${type}`;
  setTimeout(() => { el.className = ''; }, 3000);
}

// ─────────────────────────────────────────────────────────────────────────────
//  1.  CHECK BACKEND HEALTH
//      Calls GET /api/health every time the page loads.
//      Updates the coloured dot in the UI.
// ─────────────────────────────────────────────────────────────────────────────
async function checkHealth() {
  dot.className = 'dot yellow';
  statusText.textContent = 'Connecting to backend…';
  try {
    const res = await fetch(`${API}/health`);
    if (res.ok) {
      dot.className = 'dot green';
      statusText.textContent = `Backend connected  ·  ${API}`;
    } else {
      throw new Error('Non-OK status');
    }
  } catch {
    dot.className = 'dot red';
    statusText.textContent = 'Backend offline — run: cd backend && npm start';
  }
}

// ─────────────────────────────────────────────────────────────────────────────
//  2.  LOAD ALL STUDENTS  (GET /api/students)
//
//  Flow:
//   Frontend  ──GET──►  Express route  ──SELECT *──►  SQLite
//             ◄──JSON──                ◄──rows──────
// ─────────────────────────────────────────────────────────────────────────────
async function loadStudents() {
  tbody.innerHTML = '<tr><td colspan="6" style="text-align:center;padding:20px;color:#94a3b8">Loading…</td></tr>';
  try {
    // Step A: browser sends HTTP GET request
    const response = await fetch(`${API}/students`);

    // Step B: parse the JSON the backend sent back
    const json = await response.json();        // { success, count, data: [...] }

    // Step C: render data into the HTML table
    countBadge.textContent = `${json.count} student${json.count !== 1 ? 's' : ''}`;
    renderTable(json.data);

  } catch (err) {
    tbody.innerHTML = '<tr><td colspan="6" style="text-align:center;padding:20px;color:#ef4444">Could not reach backend. Is it running?</td></tr>';
    console.error('[fetch] loadStudents error:', err);
  }
}

// ─────────────────────────────────────────────────────────────────────────────
//  3.  ADD A STUDENT  (POST /api/students)
//
//  Flow:
//   Frontend  ──POST + JSON body──►  Express route  ──INSERT──►  SQLite
//             ◄──new student JSON──                 ◄──lastId──
// ─────────────────────────────────────────────────────────────────────────────
form.addEventListener('submit', async (e) => {
  e.preventDefault();                          // prevent full-page reload

  const payload = {
    name:    document.getElementById('name').value.trim(),
    age:     Number(document.getElementById('age').value),
    grade:   document.getElementById('grade').value,
    subject: document.getElementById('subject').value.trim(),
  };

  try {
    const response = await fetch(`${API}/students`, {
      method:  'POST',
      headers: { 'Content-Type': 'application/json' },  // tell the server it's JSON
      body:    JSON.stringify(payload),                  // convert JS object → string
    });

    const json = await response.json();

    if (json.success) {
      toast(`✓ Added ${json.data.name}`);
      form.reset();
      loadStudents();        // refresh the table
    } else {
      toast(json.message, 'error');
    }
  } catch (err) {
    toast('Error adding student', 'error');
    console.error('[fetch] addStudent error:', err);
  }
});

// ─────────────────────────────────────────────────────────────────────────────
//  4.  DELETE A STUDENT  (DELETE /api/students/:id)
//
//  Flow:
//   Frontend  ──DELETE /api/students/3──►  Express route  ──DELETE──►  SQLite
//             ◄──{ success: true }─────                  ◄──ok──────
// ─────────────────────────────────────────────────────────────────────────────
async function deleteStudent(id, name) {
  if (!confirm(`Delete "${name}"?`)) return;

  try {
    const response = await fetch(`${API}/students/${id}`, { method: 'DELETE' });
    const json = await response.json();

    if (json.success) {
      toast(`✓ Deleted ${name}`);
      loadStudents();
    } else {
      toast(json.message, 'error');
    }
  } catch (err) {
    toast('Error deleting student', 'error');
    console.error('[fetch] deleteStudent error:', err);
  }
}

// ─────────────────────────────────────────────────────────────────────────────
//  RENDER HELPER  – turns the JSON array from the API into HTML rows
// ─────────────────────────────────────────────────────────────────────────────
function renderTable(students) {
  if (!students.length) {
    tbody.innerHTML = '<tr><td colspan="6" style="text-align:center;padding:20px;color:#94a3b8">No students yet. Add one above!</td></tr>';
    return;
  }

  tbody.innerHTML = students.map(s => `
    <tr>
      <td>${s.id}</td>
      <td><strong>${escHtml(s.name)}</strong></td>
      <td>${s.age}</td>
      <td><span class="grade-badge grade-${escHtml(s.grade)}">${escHtml(s.grade)}</span></td>
      <td>${escHtml(s.subject)}</td>
      <td><button class="btn-del" onclick="deleteStudent(${s.id}, '${escHtml(s.name)}')">Delete</button></td>
    </tr>
  `).join('');
}

// XSS guard – escape HTML special characters before inserting into the DOM
function escHtml(str) {
  return String(str)
    .replace(/&/g,  '&amp;')
    .replace(/</g,  '&lt;')
    .replace(/>/g,  '&gt;')
    .replace(/"/g,  '&quot;')
    .replace(/'/g,  '&#39;');
}

// ─────────────────────────────────────────────────────────────────────────────
//  INIT  – runs when the page first loads
// ─────────────────────────────────────────────────────────────────────────────
(async () => {
  await checkHealth();
  await loadStudents();
})();
