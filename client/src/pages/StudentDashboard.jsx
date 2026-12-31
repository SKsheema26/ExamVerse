import React, { useState, useEffect } from 'react';
import { fetchApi } from '../utils/api.js';
import { Clock, HelpCircle, CheckCircle2, Play, Search, BookOpen, Award, FileText } from 'lucide-react';

export default function StudentDashboard({ onStartExam, onViewResult }) {
  const [exams, setExams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [error, setError] = useState('');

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

  const filteredExams = exams.filter(e =>
    e.title.toLowerCase().includes(search.toLowerCase()) ||
    e.subject.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div>
      {/* Dark Rich Brown Hero Section (#895129) */}
      <div style={{
        background: 'linear-gradient(135deg, #895129 0%, #6e3e1e 100%)',
        color: '#ffffff',
        padding: '2rem 2.25rem',
        borderRadius: '18px',
        marginBottom: '2rem',
        boxShadow: '0 10px 25px rgba(137, 81, 41, 0.25)',
        border: '2px solid #F9E076'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', color: '#FFC107', fontWeight: 800, fontSize: '0.85rem', textTransform: 'uppercase', marginBottom: '0.5rem' }}>
          <Award size={18} /> Student Arena
        </div>
        <h1 style={{ color: '#ffffff', marginBottom: '0.4rem' }}>Available Examinations</h1>
        <p style={{ color: '#FFFDD0', fontSize: '1.05rem', maxWidth: '860px', lineHeight: 1.6 }}>
          Select an examination to test your knowledge. Complete questions within the live countdown limit for <span style={{ whiteSpace: 'nowrap' }}>instant auto&#8209;graded feedback.</span>
        </p>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', gap: '1rem', flexWrap: 'wrap' }}>
        <div style={{ position: 'relative', width: '320px' }}>
          <input type="text" className="form-input" placeholder="Search by title or subject..." value={search} onChange={e => setSearch(e.target.value)} style={{ paddingLeft: '2.5rem' }} />
          <Search size={18} style={{ position: 'absolute', left: '0.8rem', top: '50%', transform: 'translateY(-50%)', color: '#895129' }} />
        </div>
        <div style={{ fontSize: '0.95rem', color: '#895129', fontWeight: 600 }}>
          Showing <strong>{filteredExams.length}</strong> active examinations
        </div>
      </div>

      {error && (
        <div style={{ background: '#fef2f2', border: '1px solid #fecaca', color: '#dc2626', padding: '1rem', borderRadius: '12px', marginBottom: '1.5rem' }}>
          {error}
        </div>
      )}

      {loading ? (
        <div style={{ textAlign: 'center', padding: '4rem', color: '#895129' }}>Loading available exams...</div>
      ) : filteredExams.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '3.5rem 1.5rem' }}>
          <BookOpen size={48} style={{ color: '#F9E076', marginBottom: '1rem' }} />
          <h3>No examinations match your search</h3>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(360px, 1fr))', gap: '1.5rem' }}>
          {filteredExams.map(exam => (
            <div key={exam.id} className="card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
                  <span className="badge badge-primary">{exam.subject}</span>
                  {exam.has_attempted ? (
                    <span className={`badge ${exam.user_status === 'PASS' ? 'badge-success' : 'badge-danger'}`}>
                      {exam.user_status === 'PASS' ? 'PASSED' : 'FAILED'}
                    </span>
                  ) : (
                    <span className="badge badge-success">READY TO ATTEMPT</span>
                  )}
                </div>

                <h3 style={{ fontSize: '1.25rem', marginBottom: '0.5rem', color: '#895129' }}>{exam.title}</h3>
                <p style={{ fontSize: '0.95rem', color: '#475569', marginBottom: '1.25rem' }}>{exam.description}</p>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', padding: '0.85rem', background: '#fef9e7', border: '1px solid #f3e5ab', borderRadius: '10px', marginBottom: '1.25rem', fontSize: '0.9rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                    <Clock size={16} color="#895129" /> <span>Duration: <strong>{exam.duration} mins</strong></span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                    <HelpCircle size={16} color="#895129" /> <span>Questions: <strong>{exam.question_count}</strong></span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                    <Award size={16} color="#895129" /> <span>Marks: <strong>{exam.total_marks} pts</strong></span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                    <CheckCircle2 size={16} color="#895129" /> <span>Target: <strong>{exam.passing_score}%</strong></span>
                  </div>
                </div>
              </div>

              <div>
                {exam.has_attempted ? (
                  <button className="btn btn-secondary btn-full" onClick={() => onViewResult(exam.id)}>
                    <FileText size={16} /> View Scorecard
                  </button>
                ) : (
                  <button className="btn btn-primary btn-full" disabled={exam.question_count === 0} onClick={() => onStartExam(exam.id)}>
                    <Play size={16} /> {exam.question_count === 0 ? 'No Questions Added' : 'Start Examination'}
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
