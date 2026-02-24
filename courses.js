const express = require('express');
const router = express.Router();
const db = require('../db');


// GET all courses
router.get('/', (req, res) => {
  const courses = db.prepare('SELECT * FROM courses ORDER BY id DESC').all();
  res.json(courses);
});

// GET single course
router.get('/:id', (req, res) => {
  const course = db.prepare('SELECT * FROM courses WHERE id = ?').get(req.params.id);
  if (!course) return res.status(404).json({ error: 'Course not found' });
  res.json(course);
});

// POST new course
router.post('/', (req, res) => {
  const { name } = req.body;
  if (!name) return res.status(400).json({ error: 'name is required' });
  const stmt = db.prepare('INSERT INTO courses (name) VALUES (?)');
  const info = stmt.run(name);
  res.status(201).json({ id: info.lastInsertRowid, name });
});

// UPDATE course
router.put('/:id', (req, res) => {
  const { name } = req.body;
  if (!name) return res.status(400).json({ error: 'name is required' });
  const stmt = db.prepare('UPDATE courses SET name = ? WHERE id = ?');
  const info = stmt.run(name, req.params.id);
  if (info.changes === 0) return res.status(404).json({ error: 'Course not found' });
  res.json({ id: Number(req.params.id), name });
});

// DELETE course (cascades to notes)
router.delete('/:id', (req, res) => {
  const stmt = db.prepare('DELETE FROM courses WHERE id = ?');
  const info = stmt.run(req.params.id);
  if (info.changes === 0) return res.status(404).json({ error: 'Course not found' });
  res.status(204).send();
});

module.exports = router;