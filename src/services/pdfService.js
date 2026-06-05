/* ══════════════════════════════════════════════════════
   src/services/pdfService.js
   PDFKit-based professional PDF generation
══════════════════════════════════════════════════════ */

'use strict';

const PDFDocument = require('pdfkit');

// Brand colors
const C = {
  primary  : '#7c3aed',
  dark     : '#0c0c12',
  heading  : '#1a1a2e',
  body     : '#374151',
  muted    : '#6b7280',
  border   : '#e5e7eb',
  white    : '#ffffff',
  accent   : '#f3f0ff',
};

/**
 * Generate a styled PDF from proposal content.
 * @param {object} proposal - Full proposal object from store
 * @returns {Buffer} PDF buffer
 */
function generatePDF(proposal) {
  return new Promise((resolve, reject) => {
    const doc    = new PDFDocument({ size: 'A4', margins: { top: 60, bottom: 60, left: 60, right: 60 }, autoFirstPage: true });
    const chunks = [];

    doc.on('data',  chunk => chunks.push(chunk));
    doc.on('end',   ()    => resolve(Buffer.concat(chunks)));
    doc.on('error', err   => reject(err));

    const { content, clientName, templateName } = proposal;
    const meta = content.metadata || {};

    // ── Cover Page ──────────────────────────────────
    // Header bar
    doc.rect(0, 0, doc.page.width, 8).fill(C.primary);

    // Purple hero block
    doc.rect(0, 8, doc.page.width, 220).fill('#f3f0ff');

    // Company badge
    doc.roundedRect(60, 40, 120, 32, 5).fill(C.primary);
    doc.font('Helvetica-Bold').fontSize(11).fillColor(C.white)
       .text(meta.preparedBy || 'Your Company', 60, 52, { width: 120, align: 'center' });

    // Proposal title
    doc.font('Helvetica-Bold').fontSize(28).fillColor(C.heading)
       .text(content.title || 'Business Proposal', 60, 100, { width: doc.page.width - 120 });

    // Prepared for
    doc.font('Helvetica').fontSize(13).fillColor(C.muted)
       .text(`Prepared for ${meta.preparedFor || clientName}`, 60, 165);

    // Meta divider
    doc.moveTo(60, 230).lineTo(doc.page.width - 60, 230).stroke(C.border);

    // Meta row
    const metaItems = [
      ['Date',        meta.date       || new Date().toLocaleDateString()],
      ['Valid Until', meta.validUntil || '30 days'],
      ['Budget',      meta.budget     || 'TBD'],
      ['Timeline',    meta.timeline   || 'TBD'],
    ];

    let mx = 60;
    doc.font('Helvetica').fontSize(9).fillColor(C.muted);
    metaItems.forEach(([label, value]) => {
      doc.text(label.toUpperCase(), mx, 245, { width: 110 });
      doc.font('Helvetica-Bold').fontSize(11).fillColor(C.heading)
         .text(value, mx, 258, { width: 110 });
      doc.font('Helvetica').fontSize(9).fillColor(C.muted);
      mx += 120;
    });

    // Spacer
    doc.moveDown(6);

    // ── Sections ─────────────────────────────────────
    (content.sections || []).forEach((section, idx) => {
      // Page break check (leave 120pt at bottom)
      if (doc.y > doc.page.height - 140) doc.addPage();

      // Section number + heading bar
      doc.rect(60, doc.y, 4, 18).fill(C.primary);
      doc.font('Helvetica-Bold').fontSize(13).fillColor(C.heading)
         .text(section.heading, 72, doc.y, { continued: false });

      doc.moveDown(0.4);

      // Section body — handle newlines as paragraph breaks
      const paragraphs = (section.content || '').split('\n').filter(p => p.trim());
      paragraphs.forEach(para => {
        // Detect numbered/bulleted list items
        const isList = /^[\d]+\.|\•|\-/.test(para.trim());
        const xOffset = isList ? 72 : 60;

        doc.font('Helvetica').fontSize(10.5).fillColor(C.body)
           .text(para.trim(), xOffset, doc.y, {
             width    : doc.page.width - 120,
             lineGap  : 3,
             paragraphGap: 4,
             align    : 'justify',
           });
        doc.moveDown(0.2);
      });

      // Section separator
      if (idx < (content.sections.length - 1)) {
        doc.moveDown(0.6);
        doc.moveTo(60, doc.y).lineTo(doc.page.width - 60, doc.y).stroke(C.border);
        doc.moveDown(0.6);
      }
    });

    // ── Footer on last page ──────────────────────────
    doc.moveDown(2);
    doc.rect(60, doc.y, doc.page.width - 120, 1).fill(C.primary);
    doc.moveDown(0.5);

    doc.font('Helvetica').fontSize(9).fillColor(C.muted)
       .text(
         `${meta.preparedBy || 'Prepared by'} · ${meta.date || ''} · Confidential`,
         60,
         doc.y,
         { align: 'center', width: doc.page.width - 120 }
       );

    // Bottom accent bar
    doc.rect(0, doc.page.height - 8, doc.page.width, 8).fill(C.primary);

    doc.end();
  });
}

module.exports = { generatePDF };
