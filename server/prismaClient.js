import { PrismaClient } from '@prisma/client';

export const prisma = new PrismaClient({
  log: ['query', 'info', 'warn', 'error']
});

export const connectPostgreSQL = async () => {
  try {
    await prisma.$connect();
    console.log('🐘 PostgreSQL Database Connected via Prisma ORM!');
  } catch (err) {
    console.warn('⚠️ PostgreSQL local connection warning:', err.message);
  }
};
