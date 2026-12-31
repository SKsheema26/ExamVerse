import express from 'express';
import { prisma } from '../prismaClient.js';
import { verifyToken, isAdmin } from '../middleware/auth.js';

const router = express.Router();

router.get('/', verifyToken, async (req, res) => {
  try {
    const userId = req.user.id;
    const userRole = req.user.role;

    const rawExams = await prisma.exam.findMany({
      include: { questions: true, results: true },
      orderBy: { createdAt: 'desc' }
    });

    const examsWithStats = rawExams.map(exam => {
      const totalMarks = exam.questions.reduce((sum, q) => sum + (q.marks || 10), 0);
      const userAttempt = userRole === 'student' ? exam.results.find(r => r.userId === userId) : null;

      return {
        id: exam.id,
        title: exam.title,
        description: exam.description,
        subject: exam.subject,
        duration: exam.duration,
        passing_score: exam.passingScore,
        total_marks: totalMarks || exam.totalMarks || 0,
        question_count: exam.questions.length,
        has_attempted: Boolean(userAttempt),
        user_score: userAttempt ? userAttempt.score : null,
        user_status: userAttempt ? userAttempt.status : null
      };
    });

    res.json(examsWithStats);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/:id', verifyToken, async (req, res) => {
  try {
    const exam = await prisma.exam.findUnique({
      where: { id: req.params.id },
      include: { questions: true }
    });

    if (!exam) return res.status(404).json({ error: 'Exam not found.' });

    const questions = exam.questions.map(q => {
      const formattedQ = {
        id: q.id,
        exam_id: q.examId,
        question: q.question,
        option_a: q.optionA,
        option_b: q.optionB,
        option_c: q.optionC,
        option_d: q.optionD,
        marks: q.marks
      };

      if (req.user.role === 'admin') {
        formattedQ.correct_option = q.correctOption;
        formattedQ.explanation = q.explanation;
      }
      return formattedQ;
    });

    res.json({
      id: exam.id,
      title: exam.title,
      description: exam.description,
      subject: exam.subject,
      duration: exam.duration,
      passing_score: exam.passingScore,
      total_marks: exam.totalMarks,
      questions
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/', verifyToken, isAdmin, async (req, res) => {
  try {
    const { title, description, subject, duration, passing_score } = req.body;
    if (!title || !duration) return res.status(400).json({ error: 'Title and duration required.' });

    const newExam = await prisma.exam.create({
      data: {
        title: title.trim(),
        description: description || '',
        subject: subject || 'General',
        duration: parseInt(duration, 10),
        passingScore: parseInt(passing_score || 60, 10),
        createdById: req.user.id
      }
    });

    res.status(201).json({
      exam: {
        id: newExam.id,
        title: newExam.title,
        description: newExam.description,
        subject: newExam.subject,
        duration: newExam.duration,
        passing_score: newExam.passingScore
      }
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/:id/questions', verifyToken, isAdmin, async (req, res) => {
  try {
    const exam = await prisma.exam.findUnique({ where: { id: req.params.id } });
    if (!exam) return res.status(404).json({ error: 'Exam not found.' });

    const { question, option_a, option_b, option_c, option_d, correct_option, marks, explanation } = req.body;
    if (!question || !option_a || !option_b || !option_c || !option_d || !correct_option) {
      return res.status(400).json({ error: 'All question fields and correct option required.' });
    }

    const newQ = await prisma.question.create({
      data: {
        examId: req.params.id,
        question: question.trim(),
        optionA: option_a.trim(),
        optionB: option_b.trim(),
        optionC: option_c.trim(),
        optionD: option_d.trim(),
        correctOption: correct_option.toUpperCase().trim(),
        marks: parseInt(marks || 10, 10),
        explanation: explanation ? explanation.trim() : ''
      }
    });

    const allQs = await prisma.question.findMany({ where: { examId: req.params.id } });
    const newTotalMarks = allQs.reduce((sum, q) => sum + q.marks, 0);
    await prisma.exam.update({ where: { id: req.params.id }, data: { totalMarks: newTotalMarks } });

    res.status(201).json({
      question: {
        id: newQ.id,
        exam_id: newQ.examId,
        question: newQ.question,
        option_a: newQ.optionA,
        option_b: newQ.optionB,
        option_c: newQ.optionC,
        option_d: newQ.optionD,
        correct_option: newQ.correctOption,
        marks: newQ.marks,
        explanation: newQ.explanation
      }
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.delete('/questions/:qId', verifyToken, isAdmin, async (req, res) => {
  try {
    const existing = await prisma.question.findUnique({ where: { id: req.params.qId } });
    if (!existing) return res.status(404).json({ error: 'Question not found.' });

    await prisma.question.delete({ where: { id: req.params.qId } });

    const remainingQs = await prisma.question.findMany({ where: { examId: existing.examId } });
    const newTotalMarks = remainingQs.reduce((sum, q) => sum + q.marks, 0);
    await prisma.exam.update({ where: { id: existing.examId }, data: { totalMarks: newTotalMarks } });

    res.json({ message: 'Question deleted.', total_marks: newTotalMarks });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.delete('/:id', verifyToken, isAdmin, async (req, res) => {
  try {
    await prisma.exam.delete({ where: { id: req.params.id } });
    res.json({ message: 'Exam deleted.' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
