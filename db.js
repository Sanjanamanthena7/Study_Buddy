const Database = require('better-sqlite3');
const db = new Database('studybuddy.db', { verbose: console.log });

// Enable foreign key enforcement
try {
  db.pragma('foreign_keys = ON');
} catch (e) {
  console.warn('Could not set PRAGMA foreign_keys:', e.message);
}

// Initialize tables (courses includes topics column)
db.exec(`
  CREATE TABLE IF NOT EXISTS courses (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    topics TEXT DEFAULT ''
  );
  CREATE TABLE IF NOT EXISTS notes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    courseId INTEGER NOT NULL,
    title TEXT NOT NULL,
    body TEXT NOT NULL,
    FOREIGN KEY (courseId) REFERENCES courses(id) ON DELETE CASCADE
  );
`);

// Performance: index to speed up queries for notes by courseId
try {
  db.exec("CREATE INDEX IF NOT EXISTS idx_notes_courseId ON notes(courseId);");
} catch (e) {
  console.warn('Could not create index idx_notes_courseId:', e.message);
}

// Migration: ensure courses.topics exists for older DBs
try {
  const cols = db.prepare("PRAGMA table_info('courses')").all();
  const hasTopics = cols.some(c => c && c.name === 'topics');
  if (!hasTopics) {
    db.prepare("ALTER TABLE courses ADD COLUMN topics TEXT DEFAULT ''").run();
    console.log('Added topics column to courses');
  }
} catch (e) {
  console.warn('Migration check failed:', e.message);
}

module.exports = db;