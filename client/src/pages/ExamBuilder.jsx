import React, { useState, useEffect } from 'react';
import { fetchApi } from '../utils/api.js';
import { ArrowLeft, PlusCircle, Trash2, CheckCircle2, HelpCircle, Save, BookOpen } from 'lucide-react';

export default function ExamBuilder({ selectedExamId, examId, onDone, onBack, onExamSaved, onExamCreated }) {
  const [activeExamId, setActiveExamId] = useState(selectedExamId || examId || null);
  const handleReturn = onDone || onBack || onExamSaved;

  const [exam, setExam] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(Boolean(activeExamId));
  const [error, setError] = useState('');

  // New exam form state (for creating exam from scratch)
  const [title, setTitle] = useState('');
  const [subject, setSubject] = useState('');
  const [description, setDescription] = useState('');
  const [duration, setDuration] = useState(15);
  const [passingScore, setPassingScore] = useState(60);
  const [totalMarks, setTotalMarks] = useState(100);
  const [creatingExam, setCreatingExam] = useState(false);

  // New question form state
  const [questionText, setQuestionText] = useState('');
  const [optionA, setOptionA] = useState('');
  const [optionB, setOptionB] = useState('');
  const [optionC, setOptionC] = useState('');
  const [optionD, setOptionD] = useState('');
  const [correctOption, setCorrectOption] = useState('A');
  const [marks, setMarks] = useState(10);
  const [explanation, setExplanation] = useState('');
  const [savingQuestion, setSavingQuestion] = useState(false);

  useEffect(() => {
    const incomingId = selectedExamId || examId || null;
    setActiveExamId(incomingId);
    if (!incomingId) {
      setExam(null);
      setQuestions([]);
      setError('');
      setLoading(false);
    }
  }, [selectedExamId, examId]);

  useEffect(() => {
    if (activeExamId) {
      loadExamDetails(activeExamId);
    } else {
      setLoading(false);
    }
  }, [activeExamId]);

  const loadExamDetails = async (id) => {
    try {
      setLoading(true);
      const data = await fetchApi(`/exams/${id}`);
      setExam(data);
      setQuestions(data.questions || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateNewExam = async (e) => {
    e.preventDefault();
    try {
      setCreatingExam(true);
      setError('');
      const data = await fetchApi('/exams', {
        method: 'POST',
        body: JSON.stringify({
          title,
          subject,
          description,
          duration: parseInt(duration, 10) || 15,
          passing_score: parseInt(passingScore, 10) || 60,
          total_marks: parseInt(totalMarks, 10) || 100
        })
      });

      const createdExam = data.exam || data;
      setExam(createdExam);
      setActiveExamId(createdExam.id);
      setQuestions([]);
      if (typeof onExamCreated === 'function') {
        onExamCreated(createdExam.id);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setCreatingExam(false);
    }
  };

  const handleAddQuestion = async (e) => {
    e.preventDefault();
    if (!activeExamId) {
      alert('Please create the examination first!');
      return;
    }

    try {
      setSavingQuestion(true);
      const res = await fetchApi(`/exams/${activeExamId}/questions`, {
        method: 'POST',
        body: JSON.stringify({
          question: questionText,
          option_a: optionA,
          option_b: optionB,
          option_c: optionC,
          option_d: optionD,
          correct_option: correctOption,
          marks: parseInt(marks, 10) || 10,
          explanation
        })
      });

      const createdQ = res.question || res;
      setQuestions(prev => [...prev, createdQ]);

      // Reset question form
      setQuestionText('');
      setOptionA('');
      setOptionB('');
      setOptionC('');
      setOptionD('');
      setCorrectOption('A');
      setExplanation('');
    } catch (err) {
      alert(err.message);
    } finally {
      setSavingQuestion(false);
    }
  };

  const handleDeleteQuestion = async (qId) => {
    if (!window.confirm('Delete this question?')) return;
    try {
      await fetchApi(`/questions/${qId}`, { method: 'DELETE' });
      setQuestions(prev => prev.filter(q => q.id !== qId));
    } catch (err) {
      alert(err.message);
    }
  };

  if (loading) return <div style={{ textAlign: 'center', padding: '4rem', color: '#895129', fontSize: '1.2rem', fontWeight: 700 }}>Loading Examination Builder...</div>;

  return (
    <div>
      {/* Hero Banner */}
      <div style={{
        background: 'linear-gradient(135deg, #895129 0%, #6e3e1e 100%)',
        color: 'white',
        padding: '2rem 2.25rem',
        borderRadius: '18px',
        marginBottom: '2rem',
        boxShadow: '0 10px 25px rgba(137, 81, 41, 0.25)',
        border: '2px solid #F9E076'
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <span style={{ fontSize: '0.85rem', fontWeight: 800, textTransform: 'uppercase', color: '#FFC107' }}>
              {activeExamId ? 'Question Management' : 'Exam Creation Studio'}
            </span>
            <h1 style={{ color: 'white', marginTop: '0.2rem' }}>
              {exam?.title || 'Create New Examination'}
            </h1>
            <p style={{ color: '#FFFDD0', fontSize: '0.95rem' }}>
              {activeExamId ? `Subject: ${exam?.subject} | Total Questions: ${questions.length}` : 'Fill in assessment specifications to initialize your examination'}
            </p>
          </div>
          <button className="btn btn-secondary" onClick={handleReturn}>
            <ArrowLeft size={16} /> Back to Dashboard
          </button>
        </div>
      </div>

      {error && (
        <div style={{ background: '#fef2f2', border: '1px solid #fecaca', color: '#dc2626', padding: '1rem 1.25rem', borderRadius: '12px', marginBottom: '1.5rem' }}>
          {error}
        </div>
      )}

      {/* CASE 1: Create New Examination Form (if activeExamId is null) */}
      {!activeExamId ? (
        <div className="card" style={{ maxWidth: '680px', margin: '0 auto', border: '2px solid #F9E076', padding: '2.25rem' }}>
          <h3 style={{ fontSize: '1.35rem', color: '#895129', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
            <BookOpen size={22} color="#895129" /> Examination Specifications
          </h3>

          <form onSubmit={handleCreateNewExam}>
            <div className="form-group">
              <label className="form-label">Examination Title</label>
              <input type="text" className="form-input" placeholder="e.g. Master of Computer Applications - Midterm Assessment" value={title} onChange={e => setTitle(e.target.value)} required />
            </div>

            <div className="form-group">
              <label className="form-label">Subject Code / Name</label>
              <input type="text" className="form-input" placeholder="e.g. MCA-204 Data Structures & Algorithms" value={subject} onChange={e => setSubject(e.target.value)} required />
            </div>

            <div className="form-group">
              <label className="form-label">Short Description</label>
              <textarea className="form-textarea" rows="3" placeholder="Brief overview of evaluation criteria and scope..." value={description} onChange={e => setDescription(e.target.value)} required />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '1rem' }}>
              <div className="form-group">
                <label className="form-label">Duration (Mins)</label>
                <input type="number" className="form-input" min="1" value={duration} onChange={e => setDuration(e.target.value)} required />
              </div>

              <div className="form-group">
                <label className="form-label">Passing Cutoff (%)</label>
                <input type="number" className="form-input" min="1" max="100" value={passingScore} onChange={e => setPassingScore(e.target.value)} required />
              </div>

              <div className="form-group">
                <label className="form-label">Total Marks</label>
                <input type="number" className="form-input" min="1" value={totalMarks} onChange={e => setTotalMarks(e.target.value)} required />
              </div>
            </div>

            <button type="submit" className="btn btn-amber btn-full btn-lg" disabled={creatingExam} style={{ marginTop: '1rem', color: '#2b2b2b', fontWeight: 700 }}>
              {creatingExam ? 'Initializing Examination...' : 'Save & Proceed to Questions →'}
            </button>
          </form>
        </div>
      ) : (
        /* CASE 2: Manage Questions for Existing Exam */
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
          {/* Add Question Form */}
          <div className="card" style={{ border: '2px solid #F9E076' }}>
            <h3 style={{ fontSize: '1.2rem', color: '#895129', marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <PlusCircle size={20} color="#895129" /> Add New MCQ Question
            </h3>

            <form onSubmit={handleAddQuestion}>
              <div className="form-group">
                <label className="form-label">Question Text</label>
                <textarea className="form-textarea" rows="3" placeholder="Enter question statement..." value={questionText} onChange={e => setQuestionText(e.target.value)} required />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.85rem' }}>
                <div className="form-group">
                  <label className="form-label">Option A</label>
                  <input type="text" className="form-input" placeholder="Option A text" value={optionA} onChange={e => setOptionA(e.target.value)} required />
                </div>

                <div className="form-group">
                  <label className="form-label">Option B</label>
                  <input type="text" className="form-input" placeholder="Option B text" value={optionB} onChange={e => setOptionB(e.target.value)} required />
                </div>

                <div className="form-group">
                  <label className="form-label">Option C</label>
                  <input type="text" className="form-input" placeholder="Option C text" value={optionC} onChange={e => setOptionC(e.target.value)} required />
                </div>

                <div className="form-group">
                  <label className="form-label">Option D</label>
                  <input type="text" className="form-input" placeholder="Option D text" value={optionD} onChange={e => setOptionD(e.target.value)} required />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.85rem' }}>
                <div className="form-group">
                  <label className="form-label">Correct Option Key</label>
                  <select className="form-select" value={correctOption} onChange={e => setCorrectOption(e.target.value)}>
                    <option value="A">Option A</option>
                    <option value="B">Option B</option>
                    <option value="C">Option C</option>
                    <option value="D">Option D</option>
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">Marks Value</label>
                  <input type="number" className="form-input" min="1" value={marks} onChange={e => setMarks(e.target.value)} required />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Answer Explanation (Optional)</label>
                <textarea className="form-textarea" rows="2" placeholder="Brief rationale for the correct answer..." value={explanation} onChange={e => setExplanation(e.target.value)} />
              </div>

              <button type="submit" className="btn btn-amber btn-full btn-lg" disabled={savingQuestion} style={{ color: '#2b2b2b', fontWeight: 700 }}>
                {savingQuestion ? 'Saving Question...' : 'Add Question to Exam'}
              </button>
            </form>
          </div>

          {/* Existing Questions List */}
          <div>
            <h3 style={{ fontSize: '1.2rem', color: '#895129', marginBottom: '1.25rem' }}>
              Existing Questions ({questions.length})
            </h3>

            {questions.length === 0 ? (
              <div className="card" style={{ textAlign: 'center', padding: '3rem' }}>
                <HelpCircle size={40} color="#F9E076" style={{ marginBottom: '1rem' }} />
                <h4>No questions added yet</h4>
                <p style={{ color: '#895129', fontSize: '0.9rem' }}>Use the form on the left to add your first question.</p>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', maxHeight: '650px', overflowY: 'auto', paddingRight: '0.5rem' }}>
                {questions.map((q, index) => (
                  <div key={q.id || index} className="card" style={{ borderLeft: '4px solid #FFC107' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                      <span style={{ fontWeight: 800, color: '#895129' }}>Q{index + 1}.</span>
                      <span className="badge badge-primary">{q.marks || 10} Marks</span>
                    </div>

                    <p style={{ fontWeight: 700, marginBottom: '0.75rem', color: '#895129' }}>{q.question}</p>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.4rem', fontSize: '0.85rem', marginBottom: '0.75rem' }}>
                      <div style={{ padding: '0.4rem', background: q.correct_option === 'A' ? '#f0fdf4' : '#fef9e7', borderRadius: '6px', border: q.correct_option === 'A' ? '1px solid #a7f3d0' : '1px solid #f3e5ab' }}>
                        <strong>A:</strong> {q.option_a} {q.correct_option === 'A' && '✓'}
                      </div>
                      <div style={{ padding: '0.4rem', background: q.correct_option === 'B' ? '#f0fdf4' : '#fef9e7', borderRadius: '6px', border: q.correct_option === 'B' ? '1px solid #a7f3d0' : '1px solid #f3e5ab' }}>
                        <strong>B:</strong> {q.option_b} {q.correct_option === 'B' && '✓'}
                      </div>
                      <div style={{ padding: '0.4rem', background: q.correct_option === 'C' ? '#f0fdf4' : '#fef9e7', borderRadius: '6px', border: q.correct_option === 'C' ? '1px solid #a7f3d0' : '1px solid #f3e5ab' }}>
                        <strong>C:</strong> {q.option_c} {q.correct_option === 'C' && '✓'}
                      </div>
                      <div style={{ padding: '0.4rem', background: q.correct_option === 'D' ? '#f0fdf4' : '#fef9e7', borderRadius: '6px', border: q.correct_option === 'D' ? '1px solid #a7f3d0' : '1px solid #f3e5ab' }}>
                        <strong>D:</strong> {q.option_d} {q.correct_option === 'D' && '✓'}
                      </div>
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                      <button className="btn btn-danger btn-sm" onClick={() => handleDeleteQuestion(q.id)}>
                        <Trash2 size={14} /> Remove
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
