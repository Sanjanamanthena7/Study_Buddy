
import { useState, useEffect } from 'react';
import CourseList from './components/CourseList';
import NoteList from './components/NoteList';
import NoteForm from './components/NoteForm';

const API = 'http://localhost:5000';

function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');

  const [courses, setCourses] = useState([]);
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [notes, setNotes] = useState([]);
  const [newCourseName, setNewCourseName] = useState('');
  const [newCourseTopics, setNewCourseTopics] = useState('');
  const [editingCourse, setEditingCourse] = useState(null);
  const [editingNote, setEditingNote] = useState(null);
  const [summary, setSummary] = useState('');
  const [_loading, setLoading] = useState(false);

  // Elegant AI Chatbot
  const [showChat, setShowChat] = useState(false);
  const [chatMessages, setChatMessages] = useState([
    { from: 'bot', text: 'Hello✨ How can I help you study today?' }
  ]);
  const [chatInput, setChatInput] = useState('');

  useEffect(() => {
    if (isLoggedIn) loadCourses();
  }, [isLoggedIn]);

  const loadCourses = async () => {
    const res = await fetch(`${API}/courses`);
    const data = await res.json();
    setCourses(data);
  };

  const login = () => {
    if (username.toLowerCase() === 'sanjana' && password === '123') {
      setIsLoggedIn(true);
    } else {
      alert('Demo Login: sanjana / 123');
    }
  };


  const addCourse = async () => {
    if (!newCourseName) return;
    await fetch(`${API}/courses`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: newCourseName, topics: newCourseTopics })
    });
    setNewCourseName('');
    setNewCourseTopics('');
    loadCourses();
  };

  const updateCourse = async (course) => {
    await fetch(`${API}/courses/${course.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: course.name, topics: course.topics || '' })
    });
    setEditingCourse(null);
    loadCourses();
  };

  const deleteCourse = async (id) => {
    await fetch(`${API}/courses/${id}`, { method: 'DELETE' });
    if (selectedCourse && selectedCourse.id === id) setSelectedCourse(null);
    loadCourses();
  };


  const selectCourse = async (course) => {
    setSelectedCourse(course);
    const res = await fetch(`${API}/courses/${course.id}/notes`);
    const data = await res.json();
    setNotes(data);
    setSummary('');
  };


  const addNote = async (note) => {
    if (!note.title || !note.body || !selectedCourse) return;
    await fetch(`${API}/courses/${selectedCourse.id}/notes`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: note.title, body: note.body })
    });
    selectCourse(selectedCourse);
  };

  const updateNote = async (note) => {
    await fetch(`${API}/notes/${note.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: note.title, body: note.body })
    });
    setEditingNote(null);
    selectCourse(selectedCourse);
  };

  const deleteNote = async (id) => {
    await fetch(`${API}/notes/${id}`, { method: 'DELETE' });
    selectCourse(selectedCourse);
  };

  const summarizeNote = async (noteId) => {
    setLoading(true);
    const res = await fetch(`${API}/notes/${noteId}/summarize`, { method: 'POST' });
    const data = await res.json();
    setSummary(data.summary);
    setLoading(false);
  };

  const sendChat = async () => {
    const input = chatInput.trim();
    if (!input) return;

    // add user message
    setChatMessages(prev => [...prev, { from: 'user', text: input }]);
    setChatInput('');
    // show typing indicator
    setChatMessages(prev => [...prev, { from: 'bot', text: 'Thinking...' }]);

    try {
      // attempt backend AI (expects an endpoint /chat that accepts conversation + optional context)
      const res = await fetch(`${API}/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: [...chatMessages, { from: 'user', text: input }],
          context: { selectedCourse }
        })
      });

      if (!res.ok) throw new Error('no-backend');

      const data = await res.json();
      const reply = data.reply || data.text || 'Sorry, I could not generate a response.';

      // replace the last "Thinking..." with the real reply
      setChatMessages(prev => {
        const copy = prev.slice();
        // find last bot "Thinking..." index from end
        for (let i = copy.length - 1; i >= 0; i--) {
          if (copy[i].from === 'bot' && copy[i].text === 'Thinking...') {
            copy[i] = { from: 'bot', text: reply };
            return copy;
          }
        }
        // fallback append
        return [...copy, { from: 'bot', text: reply }];
      });
    } catch (err) {
      console.error(err);
      // local fallback simple intent handling for study-related queries
      const t = input.toLowerCase();
      let reply = "I can help with summaries, study plans, topics, or practice questions. What would you like?";

      if (t.includes('plan') || t.includes('schedule')) {
        reply = `Quick 4-week study plan${selectedCourse ? ` for ${selectedCourse.name}` : ''}:\n\nWeek 1: Overview & fundamentals\nWeek 2: Core topics and examples\nWeek 3: Practice problems\nWeek 4: Review & mock test\nWould you like a detailed day-by-day plan?`;
      } else if (t.includes('topic') || t.includes('topics') || t.includes('syllabus')) {
        reply = `Key topics${selectedCourse ? ` in ${selectedCourse.name}` : ''}:\n- Topic 1\n- Topic 2\n- Topic 3\nTell me which one to expand on.`;
      } else if (t.includes('practice') || t.includes('question')) {
        reply = `I can generate practice questions. Which topic or difficulty (easy/medium/hard) do you want?`;
      } else if (t.includes('summary')) {
        reply = `Send the note text or tell me the note title and I'll provide a concise summary.`;
      } else if (t.includes('course') || t.includes('courses')) {
        reply = `Your courses:\n${courses.length ? courses.map(c => `- ${c.name}`).join('\n') : 'No courses yet. Add one to get tailored help.'}`;
      }

      // replace the last "Thinking..." with fallback reply
      setChatMessages(prev => {
        const copy = prev.slice();
        for (let i = copy.length - 1; i >= 0; i--) {
          if (copy[i].from === 'bot' && copy[i].text === 'Thinking...') {
            copy[i] = { from: 'bot', text: reply };
            return copy;
          }
        }
        return [...copy, { from: 'bot', text: reply }];
      });
    }
  };

  if (!isLoggedIn) {
    return (
      <div style={{ minHeight: '100vh', background: 'linear-gradient(135deg, #1a0f2e, #2d1b4e)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Segoe UI' }}>
        <div style={{ background: 'rgba(255,255,255,0.08)', backdropFilter: 'blur(20px)', padding: '60px', borderRadius: '24px', border: '1px solid rgba(255,255,255,0.1)', width: '420px', textAlign: 'center' }}>
          <h1 style={{ fontSize: '52px', fontWeight: '700', background: 'linear-gradient(90deg, #c084fc, #67e8f9)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>StudyBuddy</h1>
          <p style={{ color: '#a5b4fc', margin: '10px 0 30px' }}>WELCOME!!</p>

          <input type="text" placeholder="Username" value={username} onChange={e => setUsername(e.target.value)} style={{ width: '100%', padding: '16px', marginBottom: '16px', background: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.2)', borderRadius: '16px', color: 'white' }} />
          <input type="password" placeholder="Password" value={password} onChange={e => setPassword(e.target.value)} style={{ width: '100%', padding: '16px', marginBottom: '20px', background: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.2)', borderRadius: '16px', color: 'white' }} />

          <button onClick={login} style={{ width: '100%', padding: '16px', background: 'linear-gradient(90deg, #c084fc, #67e8f9)', border: 'none', borderRadius: '16px', fontSize: '18px', fontWeight: 'bold', color: '#1e1b4b' }}>
            Enter
          </button>
          <p style={{ marginTop: '20px', color: '#64748b', fontSize: '14px' }}>Demo: sanjana / 123</p>
        </div>
      </div>
    );
  }

  return (
    <div style={{ minHeight: '100vh', background: 'linear-gradient(135deg, #1a0f2e, #2d1b4e)', color: '#e0e7ff', fontFamily: 'Segoe UI' }}>
      {/* Header */}
      <div style={{ background: 'rgba(15, 23, 42, 0.7)', backdropFilter: 'blur(20px)', borderBottom: '1px solid rgba(255,255,255,0.1)', position: 'sticky', top: '0', zIndex: '50' }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '20px 40px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{ width: '42px', height: '42px', background: 'linear-gradient(135deg, #c084fc, #67e8f9)', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '24px' }}>📖</div>
            <h1 style={{ fontSize: '32px', fontWeight: '700', background: 'linear-gradient(90deg, #c084fc, #67e8f9)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>StudyBuddy</h1>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
            <button onClick={() => setShowChat(true)} style={{ padding: '12px 24px', background: 'rgba(255,255,255,0.1)', borderRadius: '9999px', display: 'flex', alignItems: 'center', gap: '8px', fontWeight: '500' }}>
              🤖 AI Assistant
            </button>
            <button onClick={() => setIsLoggedIn(false)} style={{ color: '#94a3b8' }}>Logout</button>
          </div>
        </div>
      </div>

      <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '40px' }}>
        <h2 style={{ fontSize: '32px', marginBottom: '30px', color: '#c4b5fd' }}>My Courses</h2>

        <div style={{ display: 'flex', gap: '16px', marginBottom: '40px' }}>
          <input
            type="text"
            value={newCourseName}
            onChange={(e) => setNewCourseName(e.target.value)}
            placeholder="Add new course..."
            style={{ flex: 1, padding: '16px 24px', background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.15)', borderRadius: '9999px', color: 'white', fontSize: '17px' }}
          />
          <input
            type="text"
            value={newCourseTopics}
            onChange={(e) => setNewCourseTopics(e.target.value)}
            placeholder="Topics (comma separated)"
            style={{ flex: 2, padding: '16px 24px', background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.12)', borderRadius: '9999px', color: 'white', fontSize: '15px' }}
          />
          <button onClick={addCourse} style={{ padding: '16px 32px', background: 'linear-gradient(90deg, #c084fc, #67e8f9)', border: 'none', borderRadius: '9999px', fontWeight: '600', color: '#1e1b4b' }}>
            Add Course
          </button>
        </div>

        <CourseList
          courses={courses}
          onSelect={selectCourse}
          onEdit={setEditingCourse}
          onDelete={deleteCourse}
        />

        {editingCourse && (
          <div style={{ marginTop: 40 }}>
            <h3>Edit Course</h3>
            <input
              type="text"
              value={editingCourse.name}
              onChange={e => setEditingCourse({ ...editingCourse, name: e.target.value })}
              style={{ padding: 12, fontSize: 18, borderRadius: 8, marginRight: 10 }}
            />
            <input
              type="text"
              value={editingCourse.topics || ''}
              onChange={e => setEditingCourse({ ...editingCourse, topics: e.target.value })}
              placeholder="Topics (comma separated)"
              style={{ display: 'block', marginTop: 10, padding: 10, width: '100%', borderRadius: 8 }}
            />
            <button onClick={() => updateCourse(editingCourse)} style={{ padding: '10px 24px', background: '#c084fc', borderRadius: '9999px', fontWeight: '600' }}>Save</button>
            <button onClick={() => setEditingCourse(null)} style={{ padding: '10px 24px', background: '#64748b', borderRadius: '9999px', fontWeight: '600', color: 'white', marginLeft: 10 }}>Cancel</button>
          </div>
        )}

        {selectedCourse && (
          <div style={{ marginTop: '60px' }}>
            <div style={{ marginBottom: '12px', color: '#94a3b8' }}>
              <button onClick={() => setSelectedCourse(null)} style={{ background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer', padding: 0 }}>Courses</button>
              <span style={{ margin: '0 8px' }}>{'/'}</span>
              <span style={{ color: '#c4b5fd', fontWeight: 600 }}>{selectedCourse.name}</span>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
              <div>
                <h2 style={{ fontSize: '32px', color: '#c4b5fd' }}>{selectedCourse.name}</h2>
                {selectedCourse.topics && (
                  <div style={{ marginTop: 8 }}>
                    {selectedCourse.topics.split(',').map((t, i) => (
                      <span key={i} style={{ background: '#312e81', color: '#c4b5fd', padding: '4px 8px', borderRadius: 8, marginRight: 6, fontSize: 13 }}>{t.trim()}</span>
                    ))}
                  </div>
                )}
              </div>
              <button onClick={() => setSelectedCourse(null)} style={{ color: '#94a3b8' }}>← Back to Courses</button>
            </div>

            {editingNote ? (
              <NoteForm
                initial={editingNote}
                onSave={note => updateNote({ ...editingNote, ...note })}
                onCancel={() => setEditingNote(null)}
              />
            ) : (
              <NoteForm onSave={addNote} />
            )}

            <div style={{ marginTop: '50px' }}>
              <h3 style={{ fontSize: '24px', marginBottom: '20px' }}>Your Notes</h3>
              <NoteList
                notes={notes}
                onEdit={note => setEditingNote(note)}
                onDelete={deleteNote}
                onSummarize={summarizeNote}
              />
              {summary && (
                <div style={{ marginTop: '24px', padding: '24px', background: 'rgba(255,255,255,0.08)', borderRadius: '16px', borderLeft: '5px solid #67e8f9' }}>
                  <strong style={{ color: '#67e8f9' }}>AI Summary:</strong>
                  <div>{summary}</div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Elegant Floating AI Assistant Button */}
      <button onClick={() => setShowChat(true)} style={{
        position: 'fixed',
        bottom: '30px',
        right: '30px',
        width: '68px',
        height: '68px',
        background: 'linear-gradient(135deg, #c084fc, #67e8f9)',
        borderRadius: '50%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: '32px',
        boxShadow: '0 10px 30px rgba(192, 132, 252, 0.4)',
        border: 'none',
        cursor: 'pointer',
        zIndex: '100'
      }}>
        ✨
      </button>

      {/* Premium AI Chat Modal */}
      {showChat && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.85)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: '200' }}>
          <div style={{ background: '#1e1b4b', width: '480px', borderRadius: '24px', overflow: 'hidden', boxShadow: '0 0 60px rgba(103, 232, 249, 0.3)' }}>
            <div style={{ padding: '20px', background: 'linear-gradient(90deg, #c084fc, #67e8f9)', color: '#1e1b4b', fontWeight: 'bold', display: 'flex', justifyContent: 'space-between' }}>
              <span>✨ AI Study Companion</span>
              <span onClick={() => setShowChat(false)} style={{ cursor: 'pointer' }}>✕</span>
            </div>

            <div style={{ height: '420px', overflowY: 'auto', padding: '20px', background: '#1e1b4b' }}>
              {chatMessages.map((msg, i) => (
                <div key={i} style={{ marginBottom: '16px', textAlign: msg.from === 'user' ? 'right' : 'left' }}>
                  <div style={{ display: 'inline-block', maxWidth: '80%', padding: '14px 20px', borderRadius: '20px', background: msg.from === 'user' ? '#67e8f9' : '#2d2a5e', color: msg.from === 'user' ? '#1e1b4b' : 'white' }}>
                    {msg.text}
                  </div>
                </div>
              ))}
            </div>

            <div style={{ padding: '16px', background: '#1e1b4b', borderTop: '1px solid #4c4a7a' }}>
              <div style={{ display: 'flex', gap: '12px' }}>
                <input
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && sendChat()}
                  placeholder="Ask anything about your studies..."
                  style={{ flex: 1, padding: '16px', background: '#2d2a5e', border: 'none', borderRadius: '9999px', color: 'white' }}
                />
                <button onClick={sendChat} style={{ padding: '0 28px', background: '#67e8f9', color: '#1e1b4b', borderRadius: '9999px', fontWeight: 'bold' }}>Send</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;