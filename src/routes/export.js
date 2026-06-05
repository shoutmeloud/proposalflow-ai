/* ══════════════════════════════════════════════════════
   src/routes/export.js
   PDF and DOCX export endpoints
══════════════════════════════════════════════════════ */

'use strict';

const express          = require('express');
const router           = express.Router();
const { requireAuth }  = require('../middleware/auth');
const store            = require('../data/store');
const { generatePDF }  = require('../services/pdfService');
const { generateDOCX } = require('../services/docxService');

router.use(requireAuth);

// ── GET /api/export/:id/pdf ───────────────────────────
router.get('/:id/pdf', async (req, res) => {
  const proposal = store.getProposalById(req.session.userId, req.params.id);
  if (!proposal) return res.status(404).json({ error: 'Proposal not found.' });

  try {
    const buffer   = await generatePDF(proposal);
    const filename = sanitizeFilename(proposal.title || 'proposal') + '.pdf';

    res.setHeader('Content-Type',        'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    res.setHeader('Content-Length',       buffer.length);
    res.send(buffer);
  } catch (err) {
    console.error('[PDF Export Error]', err.message);
    res.status(500).json({ error: 'PDF generation failed: ' + err.message });
  }
});

// ── GET /api/export/:id/docx ──────────────────────────
router.get('/:id/docx', async (req, res) => {
  const proposal = store.getProposalById(req.session.userId, req.params.id);
  if (!proposal) return res.status(404).json({ error: 'Proposal not found.' });

  try {
    const buffer   = await generateDOCX(proposal);
    const filename = sanitizeFilename(proposal.title || 'proposal') + '.docx';

    res.setHeader('Content-Type',        'application/vnd.openxmlformats-officedocument.wordprocessingml.document');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    res.setHeader('Content-Length',       buffer.length);
    res.send(buffer);
  } catch (err) {
    console.error('[DOCX Export Error]', err.message);
    res.status(500).json({ error: 'DOCX generation failed: ' + err.message });
  }
});

function sanitizeFilename(name) {
  return name.replace(/[^a-z0-9\s-]/gi, '').replace(/\s+/g, '-').substring(0, 60).toLowerCase();
}

module.exports = router;
