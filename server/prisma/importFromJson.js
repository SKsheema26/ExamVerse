import { PrismaClient } from '@prisma/client';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const prisma = new PrismaClient();

async function main() {
  console.log('🔄 Syncing all existing Users, Exams, Questions, and Results to PostgreSQL...');

  const jsonPath = path.join(__dirname, '../examverse_data.json');
  if (!fs.existsSync(jsonPath)) {
    console.log('⚠️ No examverse_data.json file found. Skipping import.');
    return;
  }

  const data = JSON.parse(fs.readFileSync(jsonPath, 'utf8'));

  // 1. Import Users
  for (const u of data.users || []) {
    await prisma.user.upsert({
      where: { email: u.email },
      update: {
        name: u.name,
        regdNo: u.regd_no || undefined,
        role: u.role === 'admin' ? 'ADMIN' : 'STUDENT'
      },
      create: {
        name: u.name,
        email: u.email,
        password: u.password,
        role: u.role === 'admin' ? 'ADMIN' : 'STUDENT',
        regdNo: u.regd_no || undefined
      }
    });
  }
  console.log(`✅ Users synchronized (${(data.users || []).length} users)`);

  // 2. Import Exams & Questions
  const adminUser = await prisma.user.findFirst({ where: { role: 'ADMIN' } });

  for (const e of data.exams || []) {
    let existingExam = await prisma.exam.findFirst({ where: { title: e.title } });
    if (!existingExam) {
      existingExam = await prisma.exam.create({
        data: {
          title: e.title,
          description: e.description || '',
          subject: e.subject || 'Computer Science',
          duration: e.duration || 10,
          passingScore: e.passing_score || 60,
          totalMarks: e.total_marks || 0,
          createdById: adminUser ? adminUser.id : (await prisma.user.findFirst()).id
        }
      });

      const relatedQuestions = (data.questions || []).filter(q => q.exam_id === e.id);
      for (const q of relatedQuestions) {
        await prisma.question.create({
          data: {
            examId: existingExam.id,
            question: q.question,
            optionA: q.option_a,
            optionB: q.option_b,
            optionC: q.option_c,
            optionD: q.option_d,
            correctOption: q.correct_option,
            marks: q.marks || 10,
            explanation: q.explanation || ''
          }
        });
      }
    }
  }
  console.log(`✅ Exams & Questions synchronized (${(data.exams || []).length} exams)`);

  // 3. Import Results
  let resultCount = 0;
  for (const r of data.results || []) {
    const studentUser = await prisma.user.findFirst({ where: { email: r.user_email } }) || await prisma.user.findFirst({ where: { role: 'STUDENT' } });
    const targetExam = await prisma.exam.findFirst({ where: { title: r.exam_title } }) || await prisma.exam.findFirst();

    if (studentUser && targetExam) {
      const existingRes = await prisma.result.findFirst({
        where: { userId: studentUser.id, examId: targetExam.id }
      });

      if (!existingRes) {
        await prisma.result.create({
          data: {
            userId: studentUser.id,
            examId: targetExam.id,
            examTitle: targetExam.title,
            score: r.score || 0,
            totalMarks: r.total_marks || 20,
            percentage: r.percentage || 0,
            status: (r.status || 'PASS').toUpperCase() === 'PASS' ? 'PASS' : 'FAIL',
            timeTakenSeconds: r.time_taken_seconds || 0,
            answersJson: r.answers || []
          }
        });
        resultCount++;
      }
    }
  }
  console.log(`✅ Student Attempt Results synchronized into PostgreSQL (${resultCount} results added)`);

  console.log('🎉 ALL USERS, EXAMS, QUESTIONS & RESULTS ARE FULLY SYNCHRONIZED IN POSTGRESQL!');
}

main()
  .catch(e => {
    console.error('❌ Sync Error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
