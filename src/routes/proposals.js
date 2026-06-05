/* ══════════════════════════════════════════════════════
   src/routes/proposals.js
   Proposal CRUD + AI generation endpoint
══════════════════════════════════════════════════════ */

'use strict';

const express             = require('express');
const router              = express.Router();
const { v4: uuidv4 }      = require('uuid');
const { requireAuth }     = require('../middleware/auth');
const store               = require('../data/store');
const { generateProposal} = require('../services/claudeService');
const { TEMPLATES }       = require('../data/templates');

// All proposal routes require auth
router.use(requireAuth);

// ── GET /api/proposals — list user's proposals ───────
router.get('/', (req, res) => {
  const proposals = store.getProposals(req.session.userId);
  // Return summary (no full content for list view)
  const summaries = proposals.map(({ content, ...rest }) => ({
    ...rest,
    preview: content?.sections?.[0]?.content?.substring(0, 150) + '...',
  }));
  res.json({ proposals: summaries });
});

// ── GET /api/proposals/templates — list templates ────
router.get('/templates', (req, res) => {
  res.json({ templates: TEMPLATES });
});

// ── GET /api/proposals/:id — single proposal ─────────
router.get('/:id', (req, res) => {
  const proposal = store.getProposalById(req.session.userId, req.params.id);
  if (!proposal) return res.status(404).json({ error: 'Proposal not found.' });
  res.json({ proposal });
});

// ── POST /api/proposals/generate — AI generation ─────
router.post('/generate', async (req, res) => {
  const {
    templateId,
    yourCompany,
    yourName,
    clientCompany,
    clientName,
    projectTitle,
    projectDescription,
    budget,
    timeline,
    keyRequirements,
    tone,
  } = req.body;

  // Validation
  const required = { templateId, yourCompany, clientCompany, projectTitle, projectDescription };
  const missing  = Object.entries(required).filter(([, v]) => !v?.trim()).map(([k]) => k);
  if (missing.length) {
    return res.status(400).json({ error: `Missing required fields: ${missing.join(', ')}` });
  }

  if (!process.env.ANTHROPIC_API_KEY) {
    return res.status(503).json({
      error: 'ANTHROPIC_API_KEY not configured. Add it to your .env file.',
    });
  }

  try {
    // Call Claude
    const content = await generateProposal({
      templateId, yourCompany, yourName, clientCompany,
      clientName, projectTitle, projectDescription,
      budget, timeline, keyRequirements, tone,
    });

    // Persist proposal
    const template = TEMPLATES.find(t => t.id === templateId);
    const proposal = {
      id          : `prop_${uuidv4().replace(/-/g, '').substring(0, 12)}`,
      userId      : req.session.userId,
      title       : projectTitle,
      clientName  : clientCompany,
      templateId,
      templateName: template?.name || templateId,
      status      : 'draft',
      budget      : budget || 'TBD',
      timeline    : timeline || 'TBD',
      createdAt   : new Date().toISOString(),
      updatedAt   : new Date().toISOString(),
      content,
    };

    store.saveProposal(req.session.userId, proposal);
    res.json({ proposal });

  } catch (err) {
    console.error('[Generate Error]', err.message);
    res.status(500).json({ error: err.message || 'AI generation failed. Please try again.' });
  }
});

// ── PATCH /api/proposals/:id/status ──────────────────
router.patch('/:id/status', (req, res) => {
  const { status } = req.body;
  const allowed    = ['draft', 'sent', 'accepted', 'declined'];
  if (!allowed.includes(status)) {
    return res.status(400).json({ error: `Status must be one of: ${allowed.join(', ')}` });
  }

  const proposal = store.getProposalById(req.session.userId, req.params.id);
  if (!proposal) return res.status(404).json({ error: 'Proposal not found.' });

  const updated = store.saveProposal(req.session.userId, { ...proposal, status });
  res.json({ proposal: updated });
});

// ── DELETE /api/proposals/:id ─────────────────────────
router.delete('/:id', (req, res) => {
  const deleted = store.deleteProposal(req.session.userId, req.params.id);
  if (!deleted) return res.status(404).json({ error: 'Proposal not found.' });
  res.json({ message: 'Proposal deleted.' });
});

module.exports = router;
