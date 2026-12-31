import React, { useState, useEffect } from 'react';
import { fetchApi } from '../utils/api.js';
import { PlusCircle, HelpCircle, Clock, Trash2, Award, Users, Search } from 'lucide-react';

export default function AdminDashboard({ onCreateExam, onManageQuestions, onAddQuestions, onViewResults }) {
  const [exams, setExams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');

  useEffect(() => {
    loadExams();
  }, []);

  const loadExams = async () => {
    try {
      setLoading(true);
      const data = await fetchApi('/exams');
      setExams(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSelectExam = (e, examId) => {
    if (e) e.stopPropagation();
    const handler = onManageQuestions || onAddQuestions;
    if (typeof handler === 'function') {
      handler(examId);
    }
  };

  const handleDelete = async (e, id, title) => {
    e.stopPropagation();
    if (!window.confirm(`Are you sure you want to delete "${title}"?`)) return;
    try {
      await fetchApi(`/exams/${id}`, { method: 'DELETE' });
      setExams(prev => prev.filter(item => item.id !== id));
    } catch (err) {
      alert(err.message);
    }
  };

  const filteredExams = exams.filter(e => e.title.toLowerCase().includes(search.toLowerCase()));

  return (
    <div>
      {/* Administrator Control Portal Hero Banner */}
      <div style={{
        background: 'linear-gradient(135deg, #895129 0%, #6e3e1e 100%)',
        color: 'white',
        padding: '3rem 2.75rem',
        minHeight: '190px',
        borderRadius: '22px',
        marginBottom: '2rem',
        border: '2px solid #F9E076',
        boxShadow: '0 12px 28px rgba(137, 81, 41, 0.25)',
        display: 'flex',
        alignItems: 'center'
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1.25rem', width: '100%' }}>
          <div>
            <span style={{ fontSize: '0.88rem', fontWeight: 800, textTransform: 'uppercase', color: '#FFC107', letterSpacing: '0.5px' }}>Administrator Control Portal</span>
            <h1 style={{ color: 'white', marginTop: '0.35rem', fontSize: '2.1rem' }}>Examinations Management</h1>
            <p style={{ color: '#FFFDD0', fontSize: '1.02rem', marginTop: '0.3rem', maxWidth: '620px' }}>
              Create, configure, and manage online assessment evaluations, durations, passing criteria, and questions.
            </p>
          </div>
          <button className="btn btn-amber btn-lg" onClick={onCreateExam} style={{ padding: '0.85rem 1.6rem', fontSize: '1rem', color: '#2b2b2b', fontWeight: 600 }}>
            <PlusCircle size={20} color="#2b2b2b" /> Create New Examination
          </button>
        </div>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', gap: '1rem' }}>
        <div style={{ position: 'relative', width: '320px' }}>
          <input type="text" className="form-input" placeholder="Search exams..." value={search} onChange={e => setSearch(e.target.value)} style={{ paddingLeft: '2.5rem' }} />
          <Search size={18} style={{ position: 'absolute', left: '0.8rem', top: '50%', transform: 'translateY(-50%)', color: '#895129' }} />
        </div>
      </div>

      {error && <div style={{ background: '#fef2f2', color: '#dc2626', padding: '1rem', borderRadius: '8px', marginBottom: '1.5rem' }}>{error}</div>}

      {loading ? (
        <div style={{ textAlign: 'center', padding: '4rem', color: '#895129' }}>Loading exams...</div>
      ) : filteredExams.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '3.5rem' }}>
          <h3>No Examinations Found</h3>
          <p style={{ color: '#895129', margin: '0.5rem 0 1.5rem 0' }}>Click below to create your first examination assessment.</p>
          <button className="btn btn-primary" onClick={onCreateExam}><PlusCircle size={16} /> Create Exam</button>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(360px, 1fr))', gap: '1.5rem' }}>
          {filteredExams.map(exam => (
            <div key={exam.id} className="card" onClick={(e) => handleSelectExam(e, exam.id)} style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', cursor: 'pointer' }}>
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
                  <span className="badge badge-primary">{exam.subject}</span>
                  <span className="badge badge-success">{exam.question_count} Questions</span>
                </div>
                <h3 style={{ fontSize: '1.25rem', marginBottom: '0.5rem', color: '#895129' }}>{exam.title}</h3>
                <p style={{ fontSize: '0.95rem', color: '#475569', marginBottom: '1.25rem' }}>{exam.description}</p>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', padding: '0.75rem', background: '#fef9e7', border: '1px solid #f3e5ab', borderRadius: '8px', marginBottom: '1.25rem', fontSize: '0.9rem' }}>
                  <div>Duration: <strong>{exam.duration} mins</strong></div>
                  <div>Passing Target: <strong>{exam.passing_score}%</strong></div>
                  <div>Total Marks: <strong>{exam.total_marks} pts</strong></div>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <button className="btn btn-secondary btn-sm" style={{ flex: 1 }} onClick={(e) => handleSelectExam(e, exam.id)}>
                  <HelpCircle size={15} /> Manage Questions
                </button>
                <button className="btn btn-danger btn-sm" onClick={(e) => handleDelete(e, exam.id, exam.title)}>
                  <Trash2 size={15} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
