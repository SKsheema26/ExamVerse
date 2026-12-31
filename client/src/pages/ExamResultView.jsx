import React, { useState, useEffect } from 'react';
import { fetchApi } from '../utils/api.js';
import { Award, ArrowLeft, CheckCircle2, XCircle, Clock, Check, X, Info } from 'lucide-react';

export default function ExamResultView({ resultId, examId, onBack }) {
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    loadResultData();
  }, [resultId, examId]);

  const loadResultData = async () => {
    try {
      setLoading(true);
      if (resultId) {
        const data = await fetchApi(`/results/${resultId}`);
        setResult(data);
      } else if (examId) {
        const results = await fetchApi('/results/my-results');
        const match = results.find(r => r.exam_id === examId);
        if (match) {
          const detail = await fetchApi(`/results/${match.id}`);
          setResult(detail);
        } else {
          setError('No attempt scorecard found for this examination.');
        }
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div style={{ textAlign: 'center', padding: '4rem', color: '#895129' }}>Loading Scorecard Evaluation...</div>;
  if (error) return <div style={{ background: '#fef2f2', color: '#dc2626', padding: '1.5rem', borderRadius: '12px' }}>{error}</div>;
  if (!result) return <div style={{ textAlign: 'center', padding: '3rem' }}>No result evaluation found.</div>;

  const isPass = result.status === 'PASS';
  const minutesTaken = Math.floor((result.time_taken_seconds || 0) / 60);
  const secondsTaken = (result.time_taken_seconds || 0) % 60;

  return (
    <div style={{ maxWidth: '900px', margin: '0 auto' }}>
      <button className="btn btn-secondary" onClick={onBack} style={{ marginBottom: '1.5rem' }}>
        <ArrowLeft size={16} /> Back to Dashboard
      </button>

      {/* Scorecard Hero Banner - Dark Rich Brown #895129 */}
      <div className="card" style={{ background: isPass ? 'linear-gradient(135deg, #895129 0%, #6e3e1e 100%)' : 'linear-gradient(135deg, #b91c1c 0%, #991b1b 100%)', color: 'white', padding: '2.5rem', marginBottom: '2rem', textAlign: 'center', border: '2px solid #F9E076', boxShadow: '0 10px 25px rgba(137, 81, 41, 0.22)' }}>
        <div style={{ display: 'inline-flex', padding: '1rem', background: 'rgba(255, 255, 255, 0.15)', borderRadius: '50%', marginBottom: '1rem' }}>
          {isPass ? <Award size={48} color="#FFC107" /> : <XCircle size={48} color="#fca5a5" />}
        </div>

        <h1 style={{ color: 'white', fontSize: '2rem', marginBottom: '0.5rem' }}>
          {isPass ? 'Congratulations! You Passed!' : 'Assessment Unsuccessful'}
        </h1>
        <p style={{ color: '#FFFDD0', fontSize: '1.1rem', marginBottom: '1.75rem' }}>
          {result.exam_title}
        </p>

        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '2rem', background: 'rgba(255, 255, 255, 0.12)', padding: '1rem 2rem', borderRadius: '16px', border: '1px solid rgba(255, 255, 255, 0.2)' }}>
          <div>
            <div style={{ fontSize: '0.85rem', color: '#F9E076', textTransform: 'uppercase', fontWeight: 700 }}>Earned Score</div>
            <div style={{ fontSize: '2.2rem', fontWeight: 800, color: '#FFC107' }}>{result.score} / {result.total_marks}</div>
          </div>
          <div style={{ width: '1px', height: '40px', background: 'rgba(255, 255, 255, 0.2)' }}></div>
          <div>
            <div style={{ fontSize: '0.85rem', color: '#F9E076', textTransform: 'uppercase', fontWeight: 700 }}>Percentage</div>
            <div style={{ fontSize: '2.2rem', fontWeight: 800, color: '#ffffff' }}>{result.percentage}%</div>
          </div>
          <div style={{ width: '1px', height: '40px', background: 'rgba(255, 255, 255, 0.2)' }}></div>
          <div>
            <div style={{ fontSize: '0.85rem', color: '#F9E076', textTransform: 'uppercase', fontWeight: 700 }}>Time Elapsed</div>
            <div style={{ fontSize: '1.5rem', fontWeight: 800, color: '#ffffff', display: 'flex', alignItems: 'center', gap: '0.4rem', marginTop: '0.3rem' }}>
              <Clock size={18} /> {minutesTaken}m {secondsTaken}s
            </div>
          </div>
        </div>
      </div>

      {/* Answer Breakdown Section */}
      <h3 style={{ fontSize: '1.3rem', color: '#895129', marginBottom: '1.25rem' }}>Detailed Answer Key Breakdown</h3>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
        {(result.answers || []).map((ans, idx) => (
          <div key={idx} className="card" style={{ borderLeft: `5px solid ${ans.is_correct ? '#15803d' : '#b91c1c'}` }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
              <span style={{ fontWeight: 700, color: '#895129' }}>Question {idx + 1}</span>
              <span className={`badge ${ans.is_correct ? 'badge-success' : 'badge-danger'}`}>
                {ans.is_correct ? `+${ans.marks || 10} Marks` : '0 Marks'}
              </span>
            </div>

            <h4 style={{ fontSize: '1.05rem', marginBottom: '1rem', color: '#895129' }}>{ans.question_text}</h4>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', marginBottom: '1rem' }}>
              {[
                { key: 'A', text: ans.option_a },
                { key: 'B', text: ans.option_b },
                { key: 'C', text: ans.option_c },
                { key: 'D', text: ans.option_d }
              ].map(opt => {
                const isSelected = ans.selected_option === opt.key;
                const isCorrect = ans.correct_option === opt.key;

                let cardClass = 'option-card';
                if (isCorrect) cardClass += ' correct';
                else if (isSelected && !isCorrect) cardClass += ' incorrect';

                return (
                  <div key={opt.key} className={cardClass} style={{ padding: '0.75rem 1rem', fontSize: '0.9rem', cursor: 'default' }}>
                    <div className="option-letter" style={{ background: isCorrect ? '#15803d' : isSelected ? '#b91c1c' : '#F9E076', color: (isCorrect || isSelected) ? '#ffffff' : '#895129' }}>
                      {opt.key}
                    </div>
                    <div style={{ flex: 1 }}>{opt.text}</div>
                    {isCorrect && <Check size={18} color="#15803d" />}
                    {isSelected && !isCorrect && <X size={18} color="#b91c1c" />}
                  </div>
                );
              })}
            </div>

            {ans.explanation && (
              <div style={{ background: '#fef9e7', padding: '0.75rem 1rem', borderRadius: '8px', border: '1px solid #f3e5ab', fontSize: '0.88rem', color: '#895129', display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                <Info size={16} color="#895129" style={{ flexShrink: 0 }} />
                <div><strong>Explanation:</strong> {ans.explanation}</div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
