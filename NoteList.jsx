import React from 'react';
import ReactMarkdown from 'react-markdown';
import rehypeRaw from 'rehype-raw';


function NoteList({ notes, onEdit, onDelete, onSummarize }) {
	return (
		<div>
			{notes.map(note => {
				const words = note.body ? note.body.split(/\s+/).filter(Boolean).length : 0;
				return (
					<div key={note.id} style={{ background: 'rgba(255,255,255,0.06)', borderRadius: '20px', padding: '20px', marginBottom: '20px', border: '1px solid rgba(255,255,255,0.1)' }}>
						<div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
							<h4 style={{ fontSize: '20px', marginBottom: '8px' }}>{note.title}</h4>
							<span style={{ color: '#94a3b8', fontSize: 13 }}>{words} words</span>
						</div>
						<div style={{ lineHeight: '1.7', marginTop: 10 }}>
							<ReactMarkdown rehypePlugins={[rehypeRaw]}>{note.body}</ReactMarkdown>
						</div>
						<div style={{ marginTop: 12, display: 'flex', gap: 10, alignItems: 'center' }}>
							<button onClick={() => onSummarize(note.id)} style={{ padding: '8px 18px', background: '#67e8f9', color: '#1e1b4b', borderRadius: 12, border: 'none', fontWeight: 600 }}>Summarize</button>
							<div style={{ marginLeft: 'auto', display: 'flex', gap: 8 }}>
								<button onClick={() => onEdit(note)} style={{ color: '#67e8f9', background: 'none', border: 'none', cursor: 'pointer', fontSize: 18 }}>✏️</button>
								<button onClick={() => onDelete(note.id)} style={{ color: '#f87171', background: 'none', border: 'none', cursor: 'pointer', fontSize: 18 }}>🗑️</button>
							</div>
						</div>
					</div>
				);
			})}
		</div>
	);
}

export default NoteList;
