import React, { useState, useEffect } from 'react';
import { fetchApi } from '../utils/api.js';
import { Award, Search, FileText } from 'lucide-react';

export default function AdminResults({ onViewResultDetail }) {
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    loadAllResults();
  }, []);

  const loadAllResults = async () => {
    try {
      setLoading(true);
      const data = await fetchApi('/results/admin/all');
      setResults(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const filteredResults = results.filter(r =>
    (r.user_name || '').toLowerCase().includes(search.toLowerCase()) ||
    (r.user_email || '').toLowerCase().includes(search.toLowerCase()) ||
    (r.exam_title || '').toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div>
      {/* Exact Match to Student Arena Hero Banner */}
      <div style={{
        background: 'linear-gradient(135deg, #895129 0%, #6e3e1e 100%)',
        color: 'white',
        padding: '2rem 2.25rem',
        borderRadius: '18px',
        marginBottom: '2rem',
        border: '2px solid #F9E076',
        boxShadow: '0 10px 25px rgba(137, 81, 41, 0.25)'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', color: '#FFC107', fontWeight: 800, fontSize: '0.85rem', textTransform: 'uppercase', marginBottom: '0.5rem' }}>
          <Award size={18} /> Candidate Gradebook Overview
        </div>
        <h1 style={{ color: 'white', marginBottom: '0.4rem' }}>Student Results & Evaluations</h1>
        <p style={{ color: '#FFFDD0', fontSize: '1.05rem', maxWidth: '680px' }}>
          Real-time candidate scorecards, pass/fail status, and detailed time analytics across all assessments.
        </p>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', gap: '1rem', flexWrap: 'wrap' }}>
        <div style={{ position: 'relative', width: '320px' }}>
          <input type="text" className="form-input" placeholder="Search by student, email, exam title..." value={search} onChange={e => setSearch(e.target.value)} style={{ paddingLeft: '2.5rem' }} />
          <Search size={18} style={{ position: 'absolute', left: '0.8rem', top: '50%', transform: 'translateY(-50%)', color: '#895129' }} />
        </div>
        <div style={{ fontSize: '0.95rem', color: '#895129', fontWeight: 600 }}>
          Total Submissions: <strong>{filteredResults.length}</strong>
        </div>
      </div>

      {error && <div style={{ background: '#fef2f2', color: '#dc2626', padding: '1rem', borderRadius: '8px', marginBottom: '1.5rem' }}>{error}</div>}

      {loading ? (
        <div style={{ textAlign: 'center', padding: '4rem', color: '#895129' }}>Loading student results...</div>
      ) : filteredResults.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '3.5rem' }}>
          <h3>No Student Attempts Recorded Yet</h3>
        </div>
      ) : (
        <div className="table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>Student Candidate</th>
                <th>Examination Title</th>
                <th>Score</th>
                <th>Percentage</th>
                <th>Status</th>
                <th>Time Spent</th>
                <th>Submitted Date</th>
                {onViewResultDetail && <th>Action</th>}
              </tr>
            </thead>
            <tbody>
              {filteredResults.map(r => {
                const isPass = r.status === 'PASS';
                const mins = Math.floor((r.time_taken_seconds || 0) / 60);
                const secs = (r.time_taken_seconds || 0) % 60;
                return (
                  <tr key={r.id}>
                    <td>
                      <div><strong>{r.user_name}</strong></div>
                      <div style={{ fontSize: '0.82rem', color: '#895129' }}>{r.user_email}</div>
                    </td>
                    <td><strong>{r.exam_title}</strong></td>
                    <td>{r.score} / {r.total_marks}</td>
                    <td><strong>{r.percentage}%</strong></td>
                    <td>
                      <span className={`badge ${isPass ? 'badge-success' : 'badge-danger'}`}>
                        {isPass ? 'PASS' : 'FAIL'}
                      </span>
                    </td>
                    <td>{mins}m {secs}s</td>
                    <td>{new Date(r.submitted_at).toLocaleDateString()}</td>
                    {onViewResultDetail && (
                      <td>
                        <button className="btn btn-secondary btn-sm" onClick={() => onViewResultDetail(r.id)}>
                          <FileText size={14} /> View Sheet
                        </button>
                      </td>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
