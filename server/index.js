import express from 'express';
import cors from 'cors';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import authRoutes from './routes/auth.js';
import examRoutes from './routes/exams.js';
import resultRoutes from './routes/results.js';
import { prisma, connectPostgreSQL } from './prismaClient.js';
import { verifyToken, isAdmin } from './middleware/auth.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Initialize PostgreSQL Connection
connectPostgreSQL();

app.use('/api/auth', authRoutes);
app.use('/api/exams', examRoutes);
app.use('/api/results', resultRoutes);

// Direct question deletion alias (used by ExamBuilder.jsx)
app.delete('/api/questions/:qId', verifyToken, isAdmin, async (req, res) => {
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

app.get('/api/health', (req, res) => {
  res.json({ status: 'online', app: 'ExamVerse API Server', db: 'PostgreSQL (Prisma ORM)', tagline: 'The Battle Begins Here' });
});

const clientDistPath = path.join(__dirname, '../client/dist');
if (fs.existsSync(clientDistPath)) {
  app.use(express.static(clientDistPath));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api')) return next();
    res.sendFile(path.join(clientDistPath, 'index.html'));
  });
} else {
  app.get('/', (req, res) => {
    res.json({ message: 'ExamVerse backend API server running with PostgreSQL on port 5000' });
  });
}

app.listen(PORT, () => {
  console.log(`====================================================`);
  console.log(` ⚔️  ExamVerse API Server running on port ${PORT}`);
  console.log(` 🐘  Database: PostgreSQL via Prisma ORM`);
  console.log(` 🚀  Tagline: "The Battle Begins Here"`);
  console.log(`====================================================`);
});
