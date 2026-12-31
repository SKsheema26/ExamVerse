import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding PostgreSQL Database via Prisma...');

  const adminHash = bcrypt.hashSync('admin123', 10);
  const studentHash = bcrypt.hashSync('student123', 10);

  // 1. Seed Users
  const adminUser = await prisma.user.upsert({
    where: { email: 'admin@examverse.com' },
    update: {},
    create: {
      name: 'Dr. Sarah Jenkins',
      email: 'admin@examverse.com',
      password: adminHash,
      role: 'ADMIN'
    }
  });

  const studentUser = await prisma.user.upsert({
    where: { email: 'sheema.firdouse@examverse.edu' },
    update: {},
    create: {
      name: 'SK. Sheema Firdouse',
      email: 'sheema.firdouse@examverse.edu',
      password: studentHash,
      role: 'STUDENT',
      regdNo: '25091F0025'
    }
  });

  // 2. Seed Exam
  const exam = await prisma.exam.create({
    data: {
      title: 'Full-Stack Web Engineering Mastery',
      description: 'Comprehensive evaluation covering modern Frontend frameworks, Node.js backend REST APIs, asynchronous JavaScript, and REST architecture principles.',
      subject: 'Computer Science',
      duration: 10,
      passingScore: 60,
      totalMarks: 20,
      createdById: adminUser.id,
      questions: {
        create: [
          {
            question: 'Which HTTP status code signifies that a requested resource was successfully created on the server?',
            optionA: '200 OK',
            optionB: '201 Created',
            optionC: '204 No Content',
            optionD: '302 Found',
            correctOption: 'B',
            marks: 10,
            explanation: 'HTTP status 201 Created indicates successful resource creation.'
          },
          {
            question: 'In React, what is the primary purpose of the `useEffect` hook?',
            optionA: 'To mutate DOM nodes synchronously.',
            optionB: 'To render HTML markup into the virtual DOM tree.',
            optionC: 'To perform side effects such as data fetching or DOM mutations after render.',
            optionD: 'To create global state variables.',
            correctOption: 'C',
            marks: 10,
            explanation: '`useEffect` allows side effects after rendering.'
          }
        ]
      }
    }
  });

  console.log('✅ PostgreSQL Database Seeded Successfully!');
}

main()
  .catch(e => {
    console.error('❌ Seeding Error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
