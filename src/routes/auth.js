/* ══════════════════════════════════════════════════════
   src/routes/auth.js
   Authentication endpoints
══════════════════════════════════════════════════════ */

'use strict';

const express = require('express');
const router  = express.Router();
const store   = require('../data/store');

// POST /api/auth/login
router.post('/login', (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required.' });
  }

  const user = store.findUserByEmail(email);

  if (!user || user.password !== password) {
    return res.status(401).json({ error: 'Invalid email or password.' });
  }

  // Set session
  req.session.userId = user.id;
  req.session.user   = {
    id     : user.id,
    name   : user.name,
    email  : user.email,
    company: user.company,
    role   : user.role,
    avatar : user.avatar,
  };

  res.json({ user: req.session.user });
});

// POST /api/auth/logout
router.post('/logout', (req, res) => {
  req.session.destroy(err => {
    if (err) return res.status(500).json({ error: 'Logout failed.' });
    res.clearCookie('connect.sid');
    res.json({ message: 'Logged out successfully.' });
  });
});

// GET /api/auth/me — Check current session
router.get('/me', (req, res) => {
  if (!req.session?.userId) {
    return res.status(401).json({ error: 'Not authenticated.' });
  }
  res.json({ user: req.session.user });
});

module.exports = router;
