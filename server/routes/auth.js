import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { prisma } from '../prismaClient.js';
import { JWT_SECRET, verifyToken, isAdmin } from '../middleware/auth.js';

const router = express.Router();
const FIXED_ADMIN_CODE = 'ADMIN2026';

router.post('/register', async (req, res) => {
  try {
    const { name, email, password, role, adminCode, regd_no } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ error: 'Name, email, and password required.' });
    }

    const userRole = role === 'admin' ? 'ADMIN' : 'STUDENT';

    if (userRole === 'ADMIN') {
      if (!adminCode || adminCode.trim().toUpperCase() !== FIXED_ADMIN_CODE) {
        return res.status(401).json({ error: 'Invalid Admin Security Code.' });
      }
    }

    const normalizedEmail = email.toLowerCase().trim();
    const existingUser = await prisma.user.findUnique({ where: { email: normalizedEmail } });
    if (existingUser) {
      return res.status(400).json({ error: 'Account with this email already exists.' });
    }

    const newUser = await prisma.user.create({
      data: {
        name: name.trim(),
        email: normalizedEmail,
        password: bcrypt.hashSync(password, 10),
        role: userRole,
        regdNo: regd_no || undefined
      }
    });

    const token = jwt.sign(
      { id: newUser.id, name: newUser.name, email: newUser.email, role: newUser.role.toLowerCase(), regd_no: newUser.regdNo },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

    res.status(201).json({ token, user: { id: newUser.id, name: newUser.name, email: newUser.email, role: newUser.role.toLowerCase(), regd_no: newUser.regdNo } });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/login', async (req, res) => {
  try {
    const { email, password, role, adminCode } = req.body;
    const normalizedEmail = (email || '').toLowerCase().trim();
    const user = await prisma.user.findUnique({ where: { email: normalizedEmail } });

    if (!user || !bcrypt.compareSync(password || '', user.password)) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    const requestedRole = (role || '').toUpperCase();
    if (requestedRole && user.role !== requestedRole) {
      return res.status(401).json({ error: `Account registered as ${user.role.toLowerCase()}.` });
    }

    if (user.role === 'ADMIN') {
      if (!adminCode || adminCode.trim().toUpperCase() !== FIXED_ADMIN_CODE) {
        return res.status(401).json({ error: 'Invalid Admin Security Code.' });
      }
    }

    const token = jwt.sign(
      { id: user.id, name: user.name, email: user.email, role: user.role.toLowerCase(), regd_no: user.regdNo },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

    res.json({ token, user: { id: user.id, name: user.name, email: user.email, role: user.role.toLowerCase(), regd_no: user.regdNo } });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/users', verifyToken, isAdmin, async (req, res) => {
  try {
    const users = await prisma.user.findMany({
      select: { id: true, name: true, email: true, role: true, regdNo: true, createdAt: true },
      orderBy: { createdAt: 'desc' }
    });

    const safeUsers = users.map(u => ({
      id: u.id,
      name: u.name,
      email: u.email,
      role: u.role.toLowerCase(),
      regd_no: u.regdNo,
      created_at: u.createdAt
    }));

    res.json(safeUsers);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
