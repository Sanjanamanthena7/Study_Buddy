import React, { useState } from 'react';
import MDEditor from '@uiw/react-md-editor';

function NoteForm({ onSave, initial = {}, onCancel }) {
  const [title, setTitle] = useState(initial.title || '');
  const [body, setBody] = useState(initial.body || '');

  return (
    <div style={{ background: 'rgba(255,255,255,0.05)', borderRadius: '24px', padding: '30px', border: '1px solid rgba(255,255,255,0.1)' }}>
      <input type="text" value={title} onChange={e => setTitle(e.target.value)} placeholder="Note Title" style={{ width: '100%', padding: '16px', background: 'transparent', border: 'none', borderBottom: '2px solid #c4b5fd', fontSize: '24px', marginBottom: '20px', color: 'white' }} />
      <div style={{ marginBottom: 20 }}>
        <MDEditor value={body} onChange={setBody} height={200} />
      </div>
      <button onClick={() => onSave({ title, body })} style={{ marginRight: 10, padding: '10px 24px', background: '#c084fc', borderRadius: '9999px', fontWeight: '600' }}>Save</button>
      {onCancel && <button onClick={onCancel} style={{ padding: '10px 24px', background: '#64748b', borderRadius: '9999px', fontWeight: '600', color: 'white' }}>Cancel</button>}
    </div>
  );
}

export default NoteForm;