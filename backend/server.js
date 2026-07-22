// ─────────────────────────────────────────────────────────────────────────────
//  SERVER ENTRY POINT  (Express)
//
//  Middleware stack (executed in order for every request):
//    cors()          → adds Access-Control headers so the browser allows
//                      a request from http://127.0.0.1:5500 → http://localhost:3000
//    express.json()  → parses "Content-Type: application/json" bodies
//    /api/students   → hands off to the students router
// ─────────────────────────────────────────────────────────────────────────────

const express = require('express');
const cors    = require('cors');

const studentRoutes = require('./routes/students');

const app  = express();
const PORT = 3000;

// ── Middleware ─────────────────────────────────────────────────────────────────
app.use(cors());           // allow any origin (fine for local dev)
app.use(express.json());   // parse JSON request bodies automatically

// ── API Routes ─────────────────────────────────────────────────────────────────
app.use('/api/students', studentRoutes);

// ── Health-check endpoint (useful to test the server is alive) ─────────────────
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

// ── 404 catch-all ──────────────────────────────────────────────────────────────
app.use((req, res) => {
  res.status(404).json({ success: false, message: `Route ${req.method} ${req.path} not found` });
});

// ── Start listening ────────────────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log('\n==============================================');
  console.log(` Student Management Backend  |  port ${PORT}`);
  console.log('==============================================');
  console.log(' Available API endpoints:');
  console.log(`   GET    http://localhost:${PORT}/api/health`);
  console.log(`   GET    http://localhost:${PORT}/api/students`);
  console.log(`   GET    http://localhost:${PORT}/api/students/:id`);
  console.log(`   POST   http://localhost:${PORT}/api/students`);
  console.log(`   PUT    http://localhost:${PORT}/api/students/:id`);
  console.log(`   DELETE http://localhost:${PORT}/api/students/:id`);
  console.log('==============================================\n');
});
