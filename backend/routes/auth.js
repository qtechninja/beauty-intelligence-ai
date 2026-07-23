const express = require('express');
const crypto = require('crypto');
const userModel = require('../models/userModel');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

function generateToken() {
  return crypto.randomBytes(32).toString('hex');
}

function createSession(db, userId) {
  const token = generateToken();
  const expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString();
  db.prepare('INSERT INTO sessions (id, user_id, expires_at) VALUES (?, ?, ?)').run(token, userId, expiresAt);
  return token;
}

router.post('/register', (req, res) => {
  try {
    const { email, password, name } = req.body;
    if (!email || !password) return res.status(400).json({ error: 'Email and password are required' });
    if (password.length < 6) return res.status(400).json({ error: 'Password must be at least 6 characters' });
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return res.status(400).json({ error: 'Invalid email address' });

    const db = req.app.locals.db;
    const existing = userModel.getByEmail(db, email.toLowerCase());
    if (existing) return res.status(400).json({ error: 'Email already registered' });

    const user = userModel.create(db, { email: email.toLowerCase(), password, name: name || email.split('@')[0] });
    const token = createSession(db, user.id);
    res.status(201).json({ data: { user, token } });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Registration failed' });
  }
});

router.post('/login', (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ error: 'Email and password are required' });

    const db = req.app.locals.db;
    const user = userModel.getByEmail(db, email.toLowerCase());
    if (!user || !userModel.verifyPassword(password, user.password)) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    const token = createSession(db, user.id);
    const { password: _, ...safeUser } = user;
    res.json({ data: { user: safeUser, token } });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Login failed' });
  }
});

router.post('/logout', requireAuth, (req, res) => {
  try {
    req.app.locals.db.prepare('DELETE FROM sessions WHERE id = ?').run(req.token);
    res.json({ data: { success: true } });
  } catch (err) {
    res.status(500).json({ error: 'Logout failed' });
  }
});

router.get('/me', requireAuth, (req, res) => {
  res.json({ data: { user: req.user } });
});

module.exports = router;
