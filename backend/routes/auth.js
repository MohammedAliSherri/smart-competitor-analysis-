import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { get, append, nextId } from '../data/store.js';

const router = express.Router();

// POST /api/auth/register
router.post('/register', async (req, res) => {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ error: 'Name, email and password are required' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const emailLower = email.toLowerCase();

    // Always use JSON store for now (MongoDB connection fails)
    const users = await get('users');
    if (users.find(u => u.email === emailLower)) {
      return res.status(409).json({ error: 'User with that email already exists' });
    }

    const id = await nextId('users');
    const newUser = { id, name, email: emailLower, passwordHash: hashedPassword, createdAt: new Date().toISOString() };
    await append('users', newUser);

    const token = jwt.sign({ id: newUser.id, email: newUser.email }, process.env.JWT_SECRET || 'dev-secret', { expiresIn: '7d' });
    return res.json({ user: { id: newUser.id, name: newUser.name, email: newUser.email }, token });
  } catch (err) {
    console.error('Register error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

// POST /api/auth/login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    const emailLower = email.toLowerCase();
    const users = await get('users');
    const user = users.find(u => u.email === emailLower);

    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const passwordField = user.passwordHash || user.password;
    const match = await bcrypt.compare(password, passwordField);
    if (!match) return res.status(401).json({ error: 'Invalid credentials' });

    const token = jwt.sign({ id: user.id, email: user.email }, process.env.JWT_SECRET || 'dev-secret', { expiresIn: '7d' });

    res.json({ user: { id: user.id, name: user.name, email: user.email }, token });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

export default router;
