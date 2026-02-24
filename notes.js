const express = require('express');
const router = express.Router();
const db = require('../db');

// GET all notes for a course
router.get('/course/:courseId', (req, res) => {
  const notes = db.prepare('SELECT * FROM notes WHERE courseId = ? ORDER BY id DESC').all(req.params.courseId);
  res.json(notes);
});

// GET single note
router.get('/:id', (req, res) => {
  const note = db.prepare('SELECT * FROM notes WHERE id = ?').get(req.params.id);
  if (!note) return res.status(404).json({ error: 'Note not found' });
  res.json(note);
});

// CREATE note
router.post('/course/:courseId', (req, res) => {
  const { title, body } = req.body;
  if (!title || !body) return res.status(400).json({ error: 'title and body required' });
  const stmt = db.prepare('INSERT INTO notes (courseId, title, body) VALUES (?, ?, ?)');
  const info = stmt.run(req.params.courseId, title, body);
  res.status(201).json({ id: info.lastInsertRowid, courseId: Number(req.params.courseId), title, body });
});

// UPDATE note
router.put('/:id', (req, res) => {
  const { title, body } = req.body;
  if (!title || !body) return res.status(400).json({ error: 'title and body required' });
  const stmt = db.prepare('UPDATE notes SET title = ?, body = ? WHERE id = ?');
  const info = stmt.run(title, body, req.params.id);
  if (info.changes === 0) return res.status(404).json({ error: 'Note not found' });
  res.json({ id: Number(req.params.id), title, body });
});

// DELETE note
router.delete('/:id', (req, res) => {
  const stmt = db.prepare('DELETE FROM notes WHERE id = ?');
  const info = stmt.run(req.params.id);
  if (info.changes === 0) return res.status(404).json({ error: 'Note not found' });
  res.status(204).send();
});

module.exports = router;