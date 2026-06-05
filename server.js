/* ══════════════════════════════════════════════════════
   ProposalFlow AI — server.js
   Express entry point
══════════════════════════════════════════════════════ */

'use strict';

require('dotenv').config();
const express        = require('express');
const session        = require('express-session');
const cors           = require('cors');
const path           = require('path');

const authRoutes     = require('./src/routes/auth');
const proposalRoutes = require('./src/routes/proposals');
const exportRoutes   = require('./src/routes/export');

const app = express();

// ── Middleware ───────────────────────────────────────
app.use(cors({ origin: true, credentials: true }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

app.use(session({
  secret           : process.env.SESSION_SECRET || 'proposalflow-dev-secret-2025',
  resave           : false,
  saveUninitialized: false,
  cookie           : {
    secure  : process.env.NODE_ENV === 'production',
    httpOnly: true,
    maxAge  : 24 * 60 * 60 * 1000, // 24h
  },
}));

// ── API Routes ───────────────────────────────────────
app.use('/api/auth',      authRoutes);
app.use('/api/proposals', proposalRoutes);
app.use('/api/export',    exportRoutes);

// ── Health check ─────────────────────────────────────
app.get('/api/health', (req, res) => {
  res.json({
    status : 'ok',
    version: '1.0.0',
    ai     : !!process.env.ANTHROPIC_API_KEY ? 'connected' : 'missing key',
  });
});

// ── Serve SPA for all non-API routes ─────────────────
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// ── Global error handler ─────────────────────────────
app.use((err, req, res, next) => {
  console.error('[Error]', err.message);
  res.status(err.status || 500).json({
    error  : err.message || 'Internal server error',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
  });
});

// ── Start ─────────────────────────────────────────────
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log('');
  console.log('  ╔═══════════════════════════════════════╗');
  console.log('  ║      ProposalFlow AI  v1.0.0           ║');
  console.log('  ╚═══════════════════════════════════════╝');
  console.log(`  🚀  Server   : http://localhost:${PORT}`);
  console.log(`  🤖  AI Engine: ${process.env.ANTHROPIC_API_KEY ? 'Claude (Anthropic)' : '⚠  No API key set'}`);
  console.log(`  📧  Demo     : demo@proposalflow.ai / demo1234`);
  console.log('');
});
