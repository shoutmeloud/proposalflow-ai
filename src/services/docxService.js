/* ══════════════════════════════════════════════════════
   src/services/docxService.js
   DOCX generation using the docx npm package
══════════════════════════════════════════════════════ */

'use strict';

const {
  Document, Packer, Paragraph, TextRun, HeadingLevel,
  AlignmentType, BorderStyle, ShadingType, TableRow, TableCell,
  Table, WidthType, Header, Footer, PageNumber, NumberFormat,
  convertInchesToTwip,
} = require('docx');

/**
 * Generate a styled DOCX from proposal content.
 * @param {object} proposal - Full proposal object
 * @returns {Promise<Buffer>} DOCX buffer
 */
async function generateDOCX(proposal) {
  const { content } = proposal;
  const meta = content.metadata || {};

  // ── Helpers ─────────────────────────────────────
  const purple      = '7c3aed';
  const purpleLight = 'f3f0ff';
  const darkText    = '1a1a2e';
  const mutedText   = '6b7280';
  const bodyText    = '374151';

  function coverParagraph(text, opts = {}) {
    return new Paragraph({
      children : [new TextRun({ text, ...opts })],
      spacing  : { after: 80 },
      alignment: AlignmentType.LEFT,
    });
  }

  function sectionHeading(text) {
    return new Paragraph({
      children: [
        new TextRun({
          text,
          bold  : true,
          size  : 26,
          color : darkText,
          font  : 'Calibri',
        }),
      ],
      heading  : HeadingLevel.HEADING_2,
      spacing  : { before: 320, after: 120 },
      border   : {
        bottom: { style: BorderStyle.SINGLE, size: 2, color: purple },
      },
    });
  }

  function bodyParagraph(text) {
    const lines = (text || '').split('\n').filter(l => l.trim());
    return lines.map(line => {
      const isList = /^[\d]+\./.test(line.trim());
      return new Paragraph({
        children: [
          new TextRun({
            text : line.trim(),
            size : 22,
            color: bodyText,
            font : 'Calibri',
          }),
        ],
        spacing  : { after: 100 },
        indent   : isList ? { left: convertInchesToTwip(0.25) } : undefined,
        alignment: AlignmentType.JUSTIFY,
      });
    });
  }

  // ── Cover section ────────────────────────────────
  const coverChildren = [
    // Title
    new Paragraph({
      children: [
        new TextRun({
          text : content.title || 'Business Proposal',
          bold : true,
          size : 52,
          color: darkText,
          font : 'Calibri',
        }),
      ],
      spacing: { before: 200, after: 200 },
      shading: { type: ShadingType.SOLID, color: purpleLight },
      indent : { left: convertInchesToTwip(0.3), right: convertInchesToTwip(0.3) },
    }),

    coverParagraph(`Prepared for: ${meta.preparedFor || ''}`, { size: 24, color: darkText, bold: true, font: 'Calibri' }),
    coverParagraph(`Prepared by: ${meta.preparedBy || ''}`,   { size: 22, color: mutedText, font: 'Calibri' }),
    coverParagraph(`Date: ${meta.date || ''}`,                 { size: 22, color: mutedText, font: 'Calibri' }),
    coverParagraph(`Valid Until: ${meta.validUntil || ''}`,    { size: 22, color: mutedText, font: 'Calibri' }),
    coverParagraph(`Budget: ${meta.budget || 'TBD'}`,          { size: 22, color: mutedText, font: 'Calibri' }),
    coverParagraph(`Timeline: ${meta.timeline || 'TBD'}`,      { size: 22, color: mutedText, font: 'Calibri' }),

    // Divider
    new Paragraph({
      children: [],
      border  : { bottom: { style: BorderStyle.SINGLE, size: 6, color: purple } },
      spacing : { before: 200, after: 400 },
    }),
  ];

  // ── Sections ──────────────────────────────────────
  const sectionChildren = [];
  (content.sections || []).forEach(section => {
    sectionChildren.push(sectionHeading(section.heading));
    bodyParagraph(section.content).forEach(p => sectionChildren.push(p));
  });

  // ── Page footer ──────────────────────────────────
  const footer = new Footer({
    children: [
      new Paragraph({
        children: [
          new TextRun({
            text : `${meta.preparedBy || ''} · Confidential  `,
            size : 16,
            color: mutedText,
            font : 'Calibri',
          }),
          new TextRun({
            children: ['Page ', PageNumber.CURRENT, ' of ', PageNumber.TOTAL_PAGES],
            size    : 16,
            color   : mutedText,
            font    : 'Calibri',
          }),
        ],
        alignment: AlignmentType.CENTER,
      }),
    ],
  });

  // ── Assemble document ────────────────────────────
  const doc = new Document({
    numbering : { config: [] },
    sections  : [
      {
        properties: {
          page: {
            margin: {
              top   : convertInchesToTwip(1),
              bottom: convertInchesToTwip(1),
              left  : convertInchesToTwip(1.2),
              right : convertInchesToTwip(1.2),
            },
          },
        },
        footers : { default: footer },
        children: [...coverChildren, ...sectionChildren],
      },
    ],
  });

  return await Packer.toBuffer(doc);
}

module.exports = { generateDOCX };
