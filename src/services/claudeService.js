/* ══════════════════════════════════════════════════════
   src/services/claudeService.js
   Anthropic Claude — AI proposal generation
══════════════════════════════════════════════════════ */

'use strict';

const Anthropic        = require('@anthropic-ai/sdk');
const { getTemplateById } = require('../data/templates');

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
const MODEL  = process.env.CLAUDE_MODEL || 'claude-sonnet-4-6';

const SYSTEM_PROMPT = `You are an elite business proposal writer with 20+ years of experience winning high-value contracts across tech, marketing, and consulting industries. You write proposals that are:

- Authoritative and confident without being arrogant
- Client-focused: always emphasizing the client's outcomes, not the vendor's features
- Concrete: specific numbers, timelines, and deliverables wherever possible
- Persuasive: using the psychology of value, trust, and urgency
- Professional: polished, well-structured, free of filler phrases

You MUST respond with ONLY valid JSON — no markdown fences, no preamble, no trailing text.`;

/**
 * Generate a structured proposal using Claude.
 * @param {object} input
 * @returns {Promise<object>} Structured proposal content
 */
async function generateProposal(input) {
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
  } = input;

  const template = getTemplateById(templateId);
  if (!template) throw new Error(`Unknown template: ${templateId}`);

  const today       = new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
  const validUntil  = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
    .toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });

  const userPrompt = `Generate a complete, professional ${template.name} proposal using the following details.

PROPOSAL CONTEXT:
- Template: ${template.name}
- Your Company: ${yourCompany}
- Your Name / Point of Contact: ${yourName}
- Client Company: ${clientCompany}
- Client Contact: ${clientName}
- Project Title: ${projectTitle}
- Project Description: ${projectDescription}
- Budget Range: ${budget}
- Desired Timeline: ${timeline}
- Key Requirements / Notes: ${keyRequirements || 'None specified'}
- Tone: ${tone || 'Professional'}
- Focus areas: ${template.prompts.focus}

REQUIRED SECTIONS (write all of these, in order):
${template.sections.map((s, i) => `${i + 1}. ${s}`).join('\n')}

INSTRUCTIONS:
- Each section should be 2–5 paragraphs or a structured list where appropriate
- Use the actual company names and project specifics — never use placeholders like [client name]
- The Investment section should reference the budget range and suggest logical payment milestones
- The timeline section should break the project into specific phases with durations
- Make the proposal feel bespoke and researched, not generic
- Tone setting: ${tone === 'Friendly' ? 'warm and approachable while remaining professional' : tone === 'Formal' ? 'highly formal and corporate' : 'confident and professional'}

Respond with ONLY this exact JSON structure (no code blocks, no extra text):
{
  "title": "<proposal title>",
  "metadata": {
    "preparedFor": "${clientCompany}",
    "preparedBy": "${yourCompany}",
    "contactName": "${yourName}",
    "date": "${today}",
    "validUntil": "${validUntil}",
    "budget": "${budget}",
    "timeline": "${timeline}"
  },
  "sections": [
    { "heading": "<section heading>", "content": "<full section content>" },
    ...
  ]
}`;

  const message = await client.messages.create({
    model     : MODEL,
    max_tokens: 4000,
    system    : SYSTEM_PROMPT,
    messages  : [{ role: 'user', content: userPrompt }],
  });

  const raw = message.content[0].text.trim();

  // Strip any accidental markdown fences
  const cleaned = raw.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '').trim();

  let parsed;
  try {
    parsed = JSON.parse(cleaned);
  } catch (e) {
    throw new Error('AI returned invalid JSON — please try again.');
  }

  if (!parsed.sections || !Array.isArray(parsed.sections)) {
    throw new Error('AI response missing sections array.');
  }

  return parsed;
}

module.exports = { generateProposal };
