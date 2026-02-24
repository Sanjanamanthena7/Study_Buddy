# StudyBuddy - Personal Learning Tool

A beautiful full-stack web application built for Flashback Labs Hackathon (Track 2).

## Tech Stack
- **Frontend**: React.js + Markdown Editor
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

