# StudyBuddy - Personal Learning Tool

A beautiful full-stack web application built for Flashback Labs Hackathon (Track 2).

## Tech Stack
- **Frontend**: React.js 
- **Backend**: Node.js + Express
- **Database**: SQLite (with relational schema)
- **AI Summarization**: Google Gemini 1.5 Flash (free)

## Features
- Any user can login with their name
- Full CRUD for Courses and Notes
- Rich text notes with Markdown support
- AI Summarize button for each note
- Elegant aesthetic UI with soft colors
- Smart AI Assistant chatbot

## Database Schema
sql
courses (
  id INTEGER PRIMARY KEY,
  name TEXT
)

notes (
  id INTEGER PRIMARY KEY,
  courseId INTEGER,
  title TEXT,
  body TEXT,
  FOREIGN KEY(courseId) REFERENCES courses(id) ON DELETE CASCADE
)

> API DOCUMENTATION

Postman Collection:

JSON File: StudyBuddy.postman_collection.json

All endpoints documented for:

Courses

Notes

AI Summaries
[studybuddy.postman_collection.json.json](https://github.com/user-attachments/files/25519169/studybuddy.postman_collection.json.json)
[Uploading studybu{
  "doctype": "html",
  "html": {
    "head": {
      "title": {
        "content": "404 Not Found"
      }
    },
    "body": {
      "h1": {
        "content": "Not Found"
      },
      "p": {
        "content": "The requested URL was not found on this server."
      },
      "hr": null,
      "address": {
        "content": "Apache Server at jsonjson.com Port 80"
      }
    }
  }
}ddy.postman_collection.json.json…]()
[studybuddy.postman_collection.json.json](https://github.com/user-attachments/files/25519169/studybuddy.postman_collection.json.json)

# LIVE DEMO:
https://study-buddy-r8j4.onrender.com
# STRESS TEST
# Analysis & Stress Test Document

## Cascade Delete
When a Course is deleted, all its Notes are automatically deleted.
This is handled by SQLite using `ON DELETE CASCADE` in the foreign key.

## AI Summarization Latency
- Average latency: 1.2 – 2.8 seconds (using Google Gemini 1.5 Flash)
- First call may take slightly longer (cold start)

## Edge Cases Tested
- Empty note body → Shows "Note is empty."
- Very long note (5000+ characters) → Still works (Gemini handles it)
- Deleting course with 50 notes → All notes deleted instantly
- Invalid note ID in summarize → Returns "Note not found"
- No internet → Fallback summary shown
- Special characters in notes → Handled properly by Markdown

## How System Handles Errors
- All API calls have proper try-catch
- User-friendly error messages shown on UI

  # SYSTEM ARCHITECTURE
  Presentation Layer (React Frontend)
        ↓ REST API (Axios HTTP Requests)
Application Layer (Node.js + Express)
        ↓
Data Layer (SQLite Relational Database)
        ↓
External AI Service (Google Gemini API)

🔹 1. Presentation Layer — React.js

Responsibilities:

User authentication (name-based login)

Dashboard UI

Course & Note CRUD interactions

Markdown rendering

AI summary display

AI Assistant interaction

Breadcrumb navigation

All frontend actions communicate with backend via RESTful API using Axios.

🔹 2. Application Layer — Node.js + Express

This layer acts as the system controller.

Responsibilities:

RESTful route handling

Business logic execution

Input validation

Error handling middleware

Database interaction

External AI API communication

REST API Design
GET    /courses
POST   /courses
PUT    /courses/:id
DELETE /courses/:id

GET    /courses/:id/notes
POST   /courses/:id/notes
PUT    /notes/:id
DELETE /notes/:id

POST   /notes/:id/summarize

Nested route structure (/courses/:id/notes) reflects relational hierarchy.

🔹 3. Data Layer — SQLite (Relational)

SQLite is used to enforce structured relational data management.

Database Schema
courses (
  id INTEGER PRIMARY KEY,
  name TEXT
)

notes (
  id INTEGER PRIMARY KEY,
  courseId INTEGER,
  title TEXT,
  body TEXT,
  FOREIGN KEY(courseId)
    REFERENCES courses(id)
    ON DELETE CASCADE
)
Referential Integrity

ON DELETE CASCADE ensures:

When a course is deleted,

All associated notes are automatically removed,

Preventing orphaned records.

Foreign keys are enabled using:

db.run("PRAGMA foreign_keys = ON");

🔹 4. AI Integration Layer — Google Gemini API

StudyBuddy integrates external AI summarization using
Google's Gemini model.

Model used:
Gemini 1.5 Flash

AI Flow
User clicks "Summarize"
        ↓
Frontend calls POST /notes/:id/summarize
        ↓
Backend retrieves note body from SQLite
        ↓
Backend sends structured prompt to Gemini API
        ↓
Gemini returns concise summary
        ↓
Backend sends JSON response to frontend
        ↓
Frontend displays formatted summary
Example API Response
{
  "noteId": 3,
  "summary": "• Key concept 1\n• Key concept 2\n• Key concept 3"
}

3️⃣ Request Lifecycle Example
Example: Creating and Summarizing a Note

User creates a course.

User adds a note inside that course.

Note is stored in SQLite with courseId foreign key.

User clicks "Summarize".

Backend fetches note content.

Backend calls Gemini API.

Summary returned and displayed instantly.

4️⃣ Deployment Architecture (Production)

Application is deployed as a single Node service on
Render.

Render Web Service
        ↓
Node + Express
        ↓
Serves React Production Build
        ↓
SQLite (local demo database)
        ↓
Gemini API (external)

Environment Variables:

PORT

LLM_API_KEY

NODE_ENV=production

5️⃣ Design Decisions
Why 3-Tier Architecture?

Clear separation between UI, logic, and data

Easier debugging

Scalable structure

Cleaner evaluation review

Why SQLite?

Lightweight

File-based

Demonstrates relational integrity

Ideal for hackathon MVP

Why RESTful Nested Routes?

Reflects database hierarchy

Improves clarity

Makes API predictable

Aligns with relational schema

6️⃣ System Strengths

✔ Full CRUD with relational enforcement
✔ Automatic cascade deletion
✔ Structured AI integration
✔ Clean RESTful architecture
✔ Production-ready deployment
