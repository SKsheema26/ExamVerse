import React, { useState, useEffect, useRef } from 'react';
import { fetchApi } from '../utils/api.js';
import { Clock, AlertTriangle, ArrowLeft, ArrowRight, CheckCircle2, Award, Flag } from 'lucide-react';

export default function TakeExam({ examId, onCompleteExam, onCancel }) {
  const [exam, setExam] = useState(null);
  const [currentQIndex, setCurrentQIndex] = useState(0);
  const [userAnswers, setUserAnswers] = useState({});
  const [markedForReview, setMarkedForReview] = useState({});
  const [timeLeftSeconds, setTimeLeftSeconds] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const userAnswersRef = useRef({});
  const timeLeftRef = useRef(0);
  const hasSubmittedRef = useRef(false);

  useEffect(() => {
    userAnswersRef.current = userAnswers;
  }, [userAnswers]);

  useEffect(() => {
    if (timeLeftSeconds !== null) {
      timeLeftRef.current = timeLeftSeconds;
    }
  }, [timeLeftSeconds]);

  useEffect(() => {
    hasSubmittedRef.current = false;
    setUserAnswers({});
    setMarkedForReview({});
    setCurrentQIndex(0);
    loadExamData();
  }, [examId]);

  useEffect(() => {
    if (!exam || submitting || timeLeftSeconds === null || timeLeftSeconds <= 0) return;

    const timer = setInterval(() => {
      setTimeLeftSeconds(prev => (prev !== null && prev > 0 ? prev - 1 : 0));
    }, 1000);

    return () => clearInterval(timer);
  }, [exam, submitting]);

  useEffect(() => {
    if (exam && timeLeftSeconds === 0 && !hasSubmittedRef.current) {
      handleAutoSubmit();
    }
  }, [exam, timeLeftSeconds]);

  const loadExamData = async () => {
    try {
      setLoading(true);
      const data = await fetchApi(`/exams/${examId}`);
      setExam(data);
      const initialSeconds = (data.duration || 10) * 60;
      timeLeftRef.current = initialSeconds;
      setTimeLeftSeconds(initialSeconds);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSelectOption = (questionId, optionKey) => {
    setUserAnswers(prev => ({
      ...prev,
      [questionId]: optionKey
    }));
  };

  const toggleMarkForReview = (questionId) => {
    setMarkedForReview(prev => ({
      ...prev,
      [questionId]: !prev[questionId]
    }));
  };

  const handleAutoSubmit = () => {
    if (hasSubmittedRef.current) return;
    alert('⏱️ Time limit reached! Your examination answers are being automatically submitted.');
    submitExam();
  };

  const submitExam = async () => {
    if (submitting || hasSubmittedRef.current || !exam) return;
    hasSubmittedRef.current = true;
    try {
      setSubmitting(true);
      const formattedAnswers = Object.entries(userAnswersRef.current).map(([qId, optKey]) => ({
        question_id: qId,
        selected_option: optKey
      }));

      const totalExamSeconds = (exam.duration || 10) * 60;
      const timeTaken = totalExamSeconds - timeLeftRef.current;

      const res = await fetchApi('/results/submit', {
        method: 'POST',
        body: JSON.stringify({
          exam_id: exam.id,
          answers: formattedAnswers,
          time_taken_seconds: Math.max(0, timeTaken)
        })
      });

      onCompleteExam(res.result);
    } catch (err) {
      hasSubmittedRef.current = false;
      alert(`Submission Error: ${err.message}`);
      setSubmitting(false);
    }
  };

  if (loading) return <div style={{ textAlign: 'center', padding: '4rem', color: '#895129' }}>Loading Examination Interface...</div>;
  if (error) return <div style={{ background: '#fef2f2', color: '#dc2626', padding: '1.5rem', borderRadius: '12px' }}>{error}</div>;
  if (!exam || !exam.questions || exam.questions.length === 0) {
    return (
      <div className="card" style={{ textAlign: 'center', padding: '3rem' }}>
        <p style={{ marginBottom: '1.25rem' }}>No questions available for this examination.</p>
        {onCancel && <button className="btn btn-secondary" onClick={onCancel}><ArrowLeft size={16} /> Back to Dashboard</button>}
      </div>
    );
  }

  const currentQ = exam.questions[currentQIndex];
  const safeSeconds = timeLeftSeconds ?? 0;
  const minutes = Math.floor(safeSeconds / 60);
  const seconds = safeSeconds % 60;
  const formattedTime = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
  const isTimeCritical = safeSeconds < 120;

  const answeredCount = Object.keys(userAnswers).length;
  const markedCount = Object.values(markedForReview).filter(Boolean).length;
  const totalQCount = exam.questions.length;
  const isCurrentMarked = Boolean(markedForReview[currentQ.id]);

  return (
    <div>
      {/* Sticky Exam Timer Banner */}
      <div className="exam-header-sticky">
        <div className="exam-header-content">
          <div>
            <span className="badge badge-primary" style={{ marginBottom: '0.2rem' }}>{exam.subject}</span>
            <h2 style={{ fontSize: '1.25rem', color: '#895129' }}>{exam.title}</h2>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
            <div className="timer-box" style={{ background: isTimeCritical ? '#fef2f2' : '#F9E076', color: isTimeCritical ? '#dc2626' : '#895129', borderColor: isTimeCritical ? '#fecaca' : '#FFC107' }}>
              <Clock size={20} className={isTimeCritical ? 'animate-pulse' : ''} />
              <span>{formattedTime}</span>
            </div>
            <button className="btn btn-amber btn-sm" onClick={submitExam} disabled={submitting}>
              <CheckCircle2 size={16} /> Submit Exam
            </button>
          </div>
        </div>
      </div>

      <div className="exam-grid">
        {/* Main Question Display */}
        <div>
          <div className="card" style={{ marginBottom: '1.5rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem', paddingBottom: '0.85rem', borderBottom: '2px solid #f3e5ab' }}>
              <span style={{ fontWeight: 800, color: '#895129', fontSize: '1.05rem' }}>
                Question {currentQIndex + 1} of {totalQCount}
              </span>
              <span className="badge badge-primary">{currentQ.marks || 10} Marks</span>
            </div>

            <h3 style={{ fontSize: '1.2rem', marginBottom: '1.5rem', color: '#3d220f', lineHeight: 1.4 }}>
              {currentQ.question}
            </h3>

            <div className="options-list">
              {[
                { key: 'A', text: currentQ.option_a },
                { key: 'B', text: currentQ.option_b },
                { key: 'C', text: currentQ.option_c },
                { key: 'D', text: currentQ.option_d }
              ].map(opt => {
                const isSelected = userAnswers[currentQ.id] === opt.key;
                return (
                  <div
                    key={opt.key}
                    className={`option-card ${isSelected ? 'selected' : ''}`}
                    onClick={() => handleSelectOption(currentQ.id, opt.key)}
                    style={{
                      borderColor: isSelected ? '#FFC107' : '#f3e5ab',
                      background: isSelected ? '#FFFDD0' : '#ffffff',
                      boxShadow: isSelected ? '0 0 0 3px rgba(255, 193, 7, 0.35)' : 'none'
                    }}
                  >
                    <div className="option-letter" style={{ background: isSelected ? '#FFC107' : '#F9E076', color: '#895129' }}>
                      {opt.key}
                    </div>
                    <div style={{ flex: 1, color: isSelected ? '#3d220f' : '#475569', fontWeight: isSelected ? 700 : 500 }}>
                      {opt.text}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Navigation Controls */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
            <button
              className="btn btn-secondary"
              disabled={currentQIndex === 0}
              onClick={() => setCurrentQIndex(prev => prev - 1)}
            >
              <ArrowLeft size={16} /> Previous Question
            </button>

            <button
              type="button"
              className={`btn ${isCurrentMarked ? 'btn-amber' : 'btn-secondary'}`}
              onClick={() => toggleMarkForReview(currentQ.id)}
            >
              <Flag size={15} /> {isCurrentMarked ? 'Unmark Review' : 'Mark for Review'}
            </button>

            {currentQIndex < totalQCount - 1 ? (
              <button
                className="btn btn-primary"
                onClick={() => setCurrentQIndex(prev => prev + 1)}
              >
                Next Question <ArrowRight size={16} />
              </button>
            ) : (
              <button
                className="btn btn-amber"
                onClick={submitExam}
                disabled={submitting}
              >
                <CheckCircle2 size={16} /> Finish & Submit Assessment
              </button>
            )}
          </div>
        </div>

        {/* Question Palette Sidebar */}
        <div>
          <div className="card" style={{ position: 'sticky', top: '140px', border: '2px solid #F9E076' }}>
            <h4 style={{ fontSize: '1.05rem', color: '#895129', marginBottom: '0.75rem' }}>Question Palette</h4>
            <p style={{ fontSize: '0.85rem', color: '#895129', marginBottom: '1.25rem' }}>
              Answered: <strong>{answeredCount} / {totalQCount}</strong> · Marked: <strong>{markedCount}</strong>
            </p>

            <div className="question-nav-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: '0.6rem', marginBottom: '1.5rem' }}>
              {exam.questions.map((q, idx) => {
                const isCurrent = idx === currentQIndex;
                const isAnswered = Boolean(userAnswers[q.id]);
                const isMarked = Boolean(markedForReview[q.id]);

                let bg = '#ffffff';
                let color = '#895129';
                let borderColor = '#f3e5ab';
                let shadow = 'none';

                if (isAnswered) {
                  bg = '#15803d';
                  color = '#ffffff';
                  borderColor = '#15803d';
                }

                if (isMarked) {
                  bg = '#f59e0b';
                  color = '#ffffff';
                  borderColor = '#d97706';
                }

                if (isCurrent) {
                  bg = '#895129';
                  color = '#ffffff';
                  borderColor = '#FFC107';
                  shadow = '0 0 0 3px rgba(255, 193, 7, 0.45)';
                }

                return (
                  <button
                    key={q.id || idx}
                    onClick={() => setCurrentQIndex(idx)}
                    style={{
                      aspectRatio: '1',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontWeight: 800,
                      fontSize: '0.9rem',
                      borderRadius: '8px',
                      border: `2px solid ${borderColor}`,
                      background: bg,
                      color: color,
                      boxShadow: shadow,
                      cursor: 'pointer',
                      transition: 'all 0.2s ease'
                    }}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>

            {/* 4-State Honeycomb Palette Legend */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem', fontSize: '0.82rem', background: '#fef9e7', padding: '0.85rem', borderRadius: '10px', border: '1px solid #f3e5ab' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                <span style={{ width: '16px', height: '16px', borderRadius: '4px', background: '#895129', border: '1.5px solid #FFC107', display: 'inline-block' }}></span>
                <span>Current Active Question</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                <span style={{ width: '16px', height: '16px', borderRadius: '4px', background: '#15803d', display: 'inline-block' }}></span>
                <span>Answered Question</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                <span style={{ width: '16px', height: '16px', borderRadius: '4px', background: '#f59e0b', display: 'inline-block' }}></span>
                <span>Marked for Review</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                <span style={{ width: '16px', height: '16px', borderRadius: '4px', background: '#ffffff', border: '1.5px solid #f3e5ab', display: 'inline-block' }}></span>
                <span>Unattempted Question</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
