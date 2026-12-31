import React, { useState, useEffect } from 'react';
import { fetchApi } from '../utils/api.js';
import { Award, Clock, FileText, CheckCircle2, XCircle } from 'lucide-react';

export default function MyResults({ onViewResultDetail }) {
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    loadMyResults();
  }, []);

  const loadMyResults = async () => {
    try {
      setLoading(true);
      const data = await fetchApi('/results/my-results');
      setResults(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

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
          <Award size={18} /> Performance History
        </div>
        <h1 style={{ color: 'white', marginBottom: '0.4rem' }}>My Examination Attempts</h1>
        <p style={{ color: '#FFFDD0', fontSize: '1.05rem', maxWidth: '680px' }}>
          Track your past test scores, percentages, evaluation status, and review complete answer keys.
        </p>
      </div>

      {error && <div style={{ background: '#fef2f2', color: '#dc2626', padding: '1rem', borderRadius: '8px', marginBottom: '1.5rem' }}>{error}</div>}

      {loading ? (
        <div style={{ textAlign: 'center', padding: '4rem', color: '#895129' }}>Loading attempt history...</div>
      ) : results.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '3.5rem' }}>
          <Award size={48} style={{ color: '#F9E076', marginBottom: '1rem' }} />
          <h3>No Examination Attempts Yet</h3>
          <p style={{ color: '#895129', marginTop: '0.5rem' }}>When you complete an exam, your scorecard and answer key will be stored here.</p>
        </div>
      ) : (
        <div className="table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>Examination Title</th>
                <th>Score Achieved</th>
                <th>Percentage</th>
                <th>Status</th>
                <th>Time Spent</th>
                <th>Submitted Date</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {results.map(r => {
                const isPass = r.status === 'PASS';
                const mins = Math.floor((r.time_taken_seconds || 0) / 60);
                const secs = (r.time_taken_seconds || 0) % 60;
                return (
                  <tr key={r.id}>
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
                    <td>
                      <button className="btn btn-secondary btn-sm" onClick={() => onViewResultDetail(r.id)}>
                        <FileText size={15} /> Review Answers
                      </button>
                    </td>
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
