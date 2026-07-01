const express = require('express');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const prisma = require('../lib/prisma');
const { z } = require('zod');

const router = express.Router();

// Validation schemas
const loginSchema = z.object({
  email: z.string().email(),
  password: z.string()
});

const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
  codeforcesHandle: z.string().min(2)
});

// Function to validate a Codeforces handle
async function validateCodeforcesHandle(handle) {
  try {
    const response = await fetch(`https://codeforces.com/api/user.info?handles=${handle}`);
    const data = await response.json();
    return data.status === 'OK' && Array.isArray(data.result) && data.result.length > 0;
  } catch (error) {
    console.error('Error validating Codeforces handle:', error);
    return false;
  }
}

// POST /api/auth/login
router.post('/login', async (req, res) => {
  try {
    const validation = loginSchema.safeParse(req.body);
    if (!validation.success) {
      return res.status(400).json({ error: 'Invalid input', details: validation.error.format() });
    }

    const { email, password } = req.body;

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const passwordMatch = await bcrypt.compare(password, user.passwordHash);
    if (!passwordMatch) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const jwtSecret = process.env.JWT_SECRET;
    if (!jwtSecret) {
      console.error('JWT_SECRET is not set in environment variables');
      return res.status(500).json({ error: 'Server configuration error' });
    }

    const token = jwt.sign(
      { id: user.id, email: user.email, codeforcesHandle: user.codeforcesHandle },
      jwtSecret,
      { expiresIn: '7d', algorithm: 'HS256' }
    );

    const { passwordHash: _, ...userWithoutPassword } = user;

    res.json({ message: 'Login successful', user: userWithoutPassword, token });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Login failed' });
  }
});

// POST /api/auth/register
router.post('/register', async (req, res) => {
  try {
    const validation = registerSchema.safeParse(req.body);
    if (!validation.success) {
      return res.status(400).json({ error: 'Invalid input', details: validation.error.format() });
    }

    const { email, password, codeforcesHandle } = req.body;

    const existingUser = await prisma.user.findFirst({
      where: { OR: [{ email }, { codeforcesHandle }] }
    });

    if (existingUser) {
      return res.status(409).json({ error: 'User already exists with this email or Codeforces handle' });
    }

    const isValidHandle = await validateCodeforcesHandle(codeforcesHandle);
    if (!isValidHandle) {
      return res.status(400).json({ error: 'Invalid Codeforces handle. Please enter a valid handle.' });
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const user = await prisma.user.create({
      data: { email, passwordHash, codeforcesHandle }
    });

    const { passwordHash: _, ...userWithoutPassword } = user;

    res.status(201).json({ message: 'User registered successfully', user: userWithoutPassword });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ error: 'Registration failed' });
  }
});

module.exports = router;
