import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { get, append, nextId } from '../data/store.js';

const router = express.Router();

// Middleware to verify JWT token
function verifyToken(req, res, next) {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) {
    return res.status(401).json({ error: 'No token provided' });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'dev-secret');
    req.user = decoded;
    next();
  } catch (err) {
    return res.status(401).json({ error: 'Invalid token' });
  }
}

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

// POST /api/auth/change-password
router.post('/change-password', verifyToken, async (req, res) => {
  try {
    const { oldPassword, newPassword } = req.body;
    if (!oldPassword || !newPassword) {
      return res.status(400).json({ error: 'Old password and new password are required' });
    }

    const users = await get('users');
    const user = users.find(u => u.id === req.user.id);

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Verify old password
    const passwordField = user.passwordHash || user.password;
    const match = await bcrypt.compare(oldPassword, passwordField);
    if (!match) {
      return res.status(401).json({ error: 'Current password is incorrect' });
    }

    // Hash and update new password
    const hashedNewPassword = await bcrypt.hash(newPassword, 10);
    const updatedUser = { ...user, passwordHash: hashedNewPassword };

    // Update in store
    const userIndex = users.findIndex(u => u.id === req.user.id);
    if (userIndex !== -1) {
      users[userIndex] = updatedUser;
      // Write back to store (for JSON file storage)
      const fs = await import('fs');
      const path = await import('path');
      const dataDir = new URL('../data', import.meta.url).pathname;
      await fs.promises.writeFile(path.join(dataDir, 'users.json'), JSON.stringify(users, null, 2));
    }

    res.json({ message: 'Password changed successfully' });
  } catch (err) {
    console.error('Change password error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

// PUT /api/auth/profile - Update user profile
router.put('/profile', verifyToken, async (req, res) => {
  try {
    const { name } = req.body;
    if (!name) {
      return res.status(400).json({ error: 'Name is required' });
    }

    const users = await get('users');
    const user = users.find(u => u.id === req.user.id);

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Update user name
    const updatedUser = { ...user, name };

    // Update in store
    const userIndex = users.findIndex(u => u.id === req.user.id);
    if (userIndex !== -1) {
      users[userIndex] = updatedUser;
      // Write back to store (for JSON file storage)
      const fs = await import('fs');
      const path = await import('path');
      const dataDir = new URL('../data', import.meta.url).pathname;
      await fs.promises.writeFile(path.join(dataDir, 'users.json'), JSON.stringify(users, null, 2));
    }

    // Update localStorage in response
    res.json({ message: 'Profile updated successfully', user: { id: updatedUser.id, name: updatedUser.name, email: updatedUser.email } });
  } catch (err) {
    console.error('Update profile error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

export default router;
