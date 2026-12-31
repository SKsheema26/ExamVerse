import express from 'express';
import { prisma } from '../prismaClient.js';
import { verifyToken, isStudent, isAdmin } from '../middleware/auth.js';

const router = express.Router();

router.post('/submit', verifyToken, isStudent, async (req, res) => {
  try {
    const { exam_id, answers, time_taken_seconds } = req.body;
    const userId = req.user.id;

    const exam = await prisma.exam.findUnique({
      where: { id: exam_id },
      include: { questions: true }
    });

    if (!exam) return res.status(404).json({ error: 'Exam not found.' });

    const existingResult = await prisma.result.findFirst({
      where: { userId, examId: exam_id }
    });

    if (existingResult) {
      return res.status(400).json({ error: 'Exam already submitted.', result: existingResult });
    }

    let earnedScore = 0;
    let maxMarks = 0;

    const detailedAnswers = exam.questions.map(q => {
      maxMarks += (q.marks || 10);
      const studentAns = (answers || []).find(a => a.question_id === q.id);
      const selectedOption = studentAns ? studentAns.selected_option : null;
      const isCorrect = selectedOption === q.correctOption;
      if (isCorrect) earnedScore += (q.marks || 10);

      return {
        question_id: q.id,
        question_text: q.question,
        option_a: q.optionA,
        option_b: q.optionB,
        option_c: q.optionC,
        option_d: q.optionD,
        correct_option: q.correctOption,
        selected_option: selectedOption,
        is_correct: isCorrect,
        marks: q.marks || 10,
        explanation: q.explanation || ''
      };
    });

    const finalTotalMarks = maxMarks || exam.totalMarks || 10;
    const percentage = Math.round((earnedScore / finalTotalMarks) * 100);
    const status = percentage >= (exam.passingScore || 60) ? 'PASS' : 'FAIL';

    const newResult = await prisma.result.create({
      data: {
        userId,
        examId: exam.id,
        examTitle: exam.title,
        score: earnedScore,
        totalMarks: finalTotalMarks,
        percentage,
        status,
        timeTakenSeconds: time_taken_seconds || 0,
        answersJson: detailedAnswers
      }
    });

    const formattedResult = {
      id: newResult.id,
      user_id: newResult.userId,
      exam_id: newResult.examId,
      exam_title: newResult.examTitle,
      score: newResult.score,
      total_marks: newResult.totalMarks,
      percentage: newResult.percentage,
      status: newResult.status,
      time_taken_seconds: newResult.timeTakenSeconds,
      answers: newResult.answersJson,
      submitted_at: newResult.submittedAt
    };

    res.status(201).json({ result: formattedResult });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/my-results', verifyToken, isStudent, async (req, res) => {
  try {
    const rawResults = await prisma.result.findMany({
      where: { userId: req.user.id },
      orderBy: { submittedAt: 'desc' }
    });

    const formatted = rawResults.map(r => ({
      id: r.id,
      user_id: r.userId,
      exam_id: r.examId,
      exam_title: r.examTitle,
      score: r.score,
      total_marks: r.totalMarks,
      percentage: r.percentage,
      status: r.status,
      time_taken_seconds: r.timeTakenSeconds,
      submitted_at: r.submittedAt
    }));

    res.json(formatted);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/admin/all', verifyToken, isAdmin, async (req, res) => {
  try {
    const results = await prisma.result.findMany({
      include: { user: true },
      orderBy: { submittedAt: 'desc' }
    });

    const formatted = results.map(r => ({
      id: r.id,
      user_id: r.userId,
      user_name: r.user.name,
      user_email: r.user.email,
      exam_id: r.examId,
      exam_title: r.examTitle,
      score: r.score,
      total_marks: r.totalMarks,
      percentage: r.percentage,
      status: r.status,
      time_taken_seconds: r.timeTakenSeconds,
      submitted_at: r.submittedAt
    }));

    res.json(formatted);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/:id', verifyToken, async (req, res) => {
  try {
    const result = await prisma.result.findUnique({
      where: { id: req.params.id },
      include: { user: true }
    });

    if (!result) return res.status(404).json({ error: 'Result not found.' });
    if (req.user.role === 'student' && result.userId !== req.user.id) {
      return res.status(403).json({ error: 'Unauthorized.' });
    }

    const formatted = {
      id: result.id,
      user_id: result.userId,
      user_name: result.user.name,
      user_email: result.user.email,
      exam_id: result.examId,
      exam_title: result.examTitle,
      score: result.score,
      total_marks: result.totalMarks,
      percentage: result.percentage,
      status: result.status,
      time_taken_seconds: result.timeTakenSeconds,
      answers: result.answersJson,
      submitted_at: result.submittedAt
    };

    res.json(formatted);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
