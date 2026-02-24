// server.js - Flashback Labs StudyBuddy Backend (Full-Stack Track)
// Node + Express + SQLite + Google Gemini summarization
console.log("USING NEW ROUTER URL - VERSION 3");
const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const cors = require('cors');

const app = express();
const port = 5000;

app.use(cors());
app.use(express.json());

// Database connection
const db = new sqlite3.Database('./studybuddy.db', (err) => {
  if (err) {
    console.error('Failed to open database:', err.message);
  } else {
    console.log('Connected to SQLite database.');
    // Ensure foreign key enforcement is enabled
    db.run('PRAGMA foreign_keys = ON;', (fkErr) => {
      if (fkErr) console.error('Failed to enable foreign_keys:', fkErr.message);
      initializeDatabase();
    });
  }
});

// Initialize tables
function initializeDatabase() {
  db.serialize(() => {
    db.run(`
      CREATE TABLE IF NOT EXISTS courses (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        topics TEXT DEFAULT ''
      )
    `);

    db.run(`
      CREATE TABLE IF NOT EXISTS notes (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        courseId INTEGER NOT NULL,
        title TEXT NOT NULL,
        body TEXT NOT NULL,
        FOREIGN KEY (courseId) REFERENCES courses(id) ON DELETE CASCADE
      )
    `);
  });
}

  // Ensure existing DB has topics column (for migrations)
  db.all("PRAGMA table_info(courses)", (err, cols) => {
    if (err) return console.error('PRAGMA error:', err.message);
    const hasTopics = Array.isArray(cols) && cols.some(c => c && c.name === 'topics');
    if (!hasTopics) {
      db.run("ALTER TABLE courses ADD COLUMN topics TEXT DEFAULT ''", (aErr) => {
        if (aErr) console.error('Failed to add topics column:', aErr.message);
        else console.log('Added topics column to courses table');
      });
    }
  });

// ────────────────────────────────────────────────
// COURSES CRUD
// ────────────────────────────────────────────────

app.get('/courses', (req, res) => {
  db.all('SELECT * FROM courses ORDER BY id DESC', [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

// GET single course (details)
app.get('/courses/:id', (req, res) => {
  const id = req.params.id;
  db.get('SELECT * FROM courses WHERE id = ?', [id], (err, row) => {
    if (err) return res.status(500).json({ error: err.message });
    if (!row) return res.status(404).json({ error: 'Course not found' });
    res.json(row);
  });
});

app.post('/courses', (req, res) => {
  const { name, topics } = req.body;
  if (!name) return res.status(400).json({ error: 'name is required' });

  db.run('INSERT INTO courses (name, topics) VALUES (?, ?)', [name, topics || ''], function (err) {
    if (err) return res.status(500).json({ error: err.message });
    res.status(201).json({ id: this.lastID, name, topics: topics || '' });
  });
});

app.put('/courses/:id', (req, res) => {
  const { name, topics } = req.body;
  const id = req.params.id;
  if (!name) return res.status(400).json({ error: 'name is required' });

  db.run('UPDATE courses SET name = ?, topics = ? WHERE id = ?', [name, topics || '', id], function (err) {
    if (err) return res.status(500).json({ error: err.message });
    if (this.changes === 0) return res.status(404).json({ error: 'Course not found' });
    res.json({ id: Number(id), name, topics: topics || '' });
  });
});

app.delete('/courses/:id', (req, res) => {
  const id = req.params.id;
  db.run('DELETE FROM courses WHERE id = ?', [id], function (err) {
    if (err) return res.status(500).json({ error: err.message });
    if (this.changes === 0) return res.status(404).json({ error: 'Course not found' });
    res.status(204).send();
  });
});

// ────────────────────────────────────────────────
// NOTES CRUD
// ────────────────────────────────────────────────

app.get('/courses/:id/notes', (req, res) => {
  const courseId = req.params.id;
  db.all('SELECT * FROM notes WHERE courseId = ?', [courseId], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

app.post('/courses/:id/notes', (req, res) => {
  const courseId = req.params.id;
  const { title, body } = req.body;
  if (!title || !body) return res.status(400).json({ error: 'title and body required' });

  db.run(
    'INSERT INTO notes (courseId, title, body) VALUES (?, ?, ?)',
    [courseId, title, body],
    function (err) {
      if (err) return res.status(500).json({ error: err.message });
      res.status(201).json({ id: this.lastID, courseId: Number(courseId), title, body });
    }
  );
});

app.put('/notes/:id', (req, res) => {
  const id = req.params.id;
  const { title, body } = req.body;
  if (!title || !body) return res.status(400).json({ error: 'title and body required' });

  db.run(
    'UPDATE notes SET title = ?, body = ? WHERE id = ?',
    [title, body, id],
    function (err) {
      if (err) return res.status(500).json({ error: err.message });
      if (this.changes === 0) return res.status(404).json({ error: 'Note not found' });
      res.json({ id: Number(id), title, body });
    }
  );
});

app.delete('/notes/:id', (req, res) => {
  const id = req.params.id;
  db.run('DELETE FROM notes WHERE id = ?', [id], function (err) {
    if (err) return res.status(500).json({ error: err.message });
    if (this.changes === 0) return res.status(404).json({ error: 'Note not found' });
    res.status(204).send();
  });
});

// ────────────────────────────────────────────────
// SUMMARIZE ENDPOINT - Google Gemini (stable & free)
// ────────────────────────────────────────────────

app.post('/notes/:id/summarize', async (req, res) => {
  const noteId = req.params.id;

  db.get('SELECT body FROM notes WHERE id = ?', [noteId], async (err, row) => {
    if (err) return res.status(500).json({ error: err.message });
    if (!row) return res.status(404).json({ error: 'Note not found' });

    const text = row.body.trim();
    if (!text) return res.json({ summary: 'Note is empty.' });

    // Simple fallback summary (first 150 chars or full text if shorter)
    const fallback = text.length > 150 ? text.substring(0, 147) + '...' : text;

    // If a Hugging Face API key is provided in environment, use it for abstractive summarization.
    const HF_KEY = process.env.HF_API_KEY;
    if (!HF_KEY) {
      return res.json({ summary: `Summary (local fallback): ${fallback}` });
    }

    try {
      const response = await fetch('https://api-inference.huggingface.co/models/facebook/bart-large-cnn', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${HF_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ inputs: text, parameters: { max_length: 120, min_length: 30 } }),
      });

      if (!response.ok) {
        console.error('HF inference error', await response.text());
        return res.json({ summary: fallback + ' (HF API error - fallback used)' });
      }

      const data = await response.json();
      // data may be an array of {summary_text: '...'} for this model
      const summary = (Array.isArray(data) ? data[0]?.summary_text : data.summary_text) || fallback;
      return res.json({ summary });
    } catch (error) {
      console.error('Summarize error:', error.message);
      return res.json({ summary: fallback + ' (AI service failed - fallback used)' });
    }
  });
});

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', db_connected: true });
});
// (no duplicate summarize endpoint)
// Start server
app.listen(port, () => {
  console.log(`StudyBuddy API running at http://localhost:${port}`);
});