import React from 'react';

function CourseList({ courses, onSelect, onEdit, onDelete }) {
	return (
		<div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '20px' }}>
			{courses.map(course => (
				<div key={course.id} title={course.topics || ''} style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '20px', padding: '20px', position: 'relative', transition: 'transform .15s ease, box-shadow .15s ease' }}>
					<div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 }}>
						<div>
							<h3 style={{ fontSize: '20px', marginBottom: '6px' }}>{course.name}</h3>
							<p style={{ color: '#a5b4fc', margin: 0, fontSize: 13 }}>ID: {course.id}</p>
							{course.topics && course.topics.trim() !== '' && (
								<div style={{ marginTop: 10, display: 'flex', gap: 8, flexWrap: 'wrap' }}>
									{course.topics.split(',').slice(0, 6).map((t, i) => (
										<span key={i} style={{ background: '#312e81', color: '#c4b5fd', padding: '6px 10px', borderRadius: 999, fontSize: 12 }}>{t.trim()}</span>
									))}
									{course.topics.split(',').length > 6 && <span style={{ color: '#94a3b8', fontSize: 12 }}>+{course.topics.split(',').length - 6} more</span>}
								</div>
							)}
						</div>
						<div style={{ display: 'flex', gap: 8 }}>
							<button onClick={() => onEdit(course)} style={{ color: '#67e8f9', background: 'none', border: 'none', cursor: 'pointer', fontSize: 18 }}>✏️</button>
							<button onClick={() => onDelete(course.id)} style={{ color: '#f87171', background: 'none', border: 'none', cursor: 'pointer', fontSize: 18 }}>🗑️</button>
						</div>
					</div>

					<div style={{ marginTop: 14, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
						<button onClick={() => onSelect(course)} style={{ marginTop: 0, background: '#c084fc', color: '#1e1b4b', borderRadius: 12, padding: '10px 18px', border: 'none', fontWeight: 700 }}>Open</button>
						<span style={{ color: '#94a3b8', fontSize: 13 }}>{course.topics ? `${course.topics.split(',').length} topics` : 'No topics'}</span>
					</div>
				</div>
			))}
		</div>
	);
}

export default CourseList;
