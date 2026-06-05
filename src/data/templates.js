/* ══════════════════════════════════════════════════════
   src/data/templates.js
   Proposal template definitions
══════════════════════════════════════════════════════ */

'use strict';

const TEMPLATES = [
  {
    id         : 'web-dev',
    name       : 'Web & App Development',
    description: 'Websites, web apps, mobile apps, e-commerce platforms',
    icon       : '💻',
    color      : '#7c3aed',
    sections   : ['Executive Summary', 'Understanding Your Needs', 'Our Proposed Solution', 'Deliverables & Scope', 'Technical Approach', 'Project Timeline', 'Investment', 'Why Choose Us', 'Next Steps'],
    prompts    : {
      focus: 'technical architecture, development stack, performance, scalability, UX/UI quality',
    },
  },
  {
    id         : 'digital-marketing',
    name       : 'Digital Marketing',
    description: 'Growth campaigns, social media, paid ads, email marketing',
    icon       : '📱',
    color      : '#db2777',
    sections   : ['Executive Summary', 'Understanding Your Needs', 'Our Proposed Solution', 'Channels & Strategy', 'Campaign Timeline', 'KPIs & Success Metrics', 'Investment', 'Why Choose Us', 'Next Steps'],
    prompts    : {
      focus: 'channel strategy, audience targeting, conversion metrics, ROI projections, campaign deliverables',
    },
  },
  {
    id         : 'software-consulting',
    name       : 'Software Consulting',
    description: 'Technical advisory, architecture reviews, team augmentation',
    icon       : '🔧',
    color      : '#0891b2',
    sections   : ['Executive Summary', 'Current Situation Assessment', 'Recommended Approach', 'Consulting Scope', 'Engagement Model', 'Deliverables', 'Timeline & Milestones', 'Investment', 'Next Steps'],
    prompts    : {
      focus: 'technical depth, problem diagnosis, specific recommendations, risk mitigation, measurable outcomes',
    },
  },
  {
    id         : 'seo-content',
    name       : 'SEO & Content Strategy',
    description: 'Search engine optimization, content marketing, blog strategy',
    icon       : '🎯',
    color      : '#059669',
    sections   : ['Executive Summary', 'Current SEO Audit Summary', 'Keyword Strategy', 'Content Plan', 'On-Page & Technical SEO', 'Link Building', 'Timeline', 'Investment', 'Next Steps'],
    prompts    : {
      focus: 'keyword opportunities, organic traffic projections, content calendar, technical fixes, authority building',
    },
  },
  {
    id         : 'ui-ux-design',
    name       : 'UI/UX Design',
    description: 'Design systems, UX audits, product interfaces, brand identity',
    icon       : '🎨',
    color      : '#ea580c',
    sections   : ['Executive Summary', 'Design Opportunity', 'Our Design Process', 'Deliverables', 'Research & Discovery', 'Timeline', 'Investment', 'Why Choose Us', 'Next Steps'],
    prompts    : {
      focus: 'user research, design process, deliverable formats, usability improvements, visual direction',
    },
  },
  {
    id         : 'business-strategy',
    name       : 'Business Strategy',
    description: 'Growth strategy, market analysis, operational improvement',
    icon       : '📈',
    color      : '#d97706',
    sections   : ['Executive Summary', 'Situation Analysis', 'Strategic Recommendations', 'Roadmap', 'Implementation Plan', 'Success Metrics', 'Investment', 'About Our Firm', 'Next Steps'],
    prompts    : {
      focus: 'strategic thinking, market context, clear recommendations, measurable milestones, business impact',
    },
  },
];

function getTemplateById(id) {
  return TEMPLATES.find(t => t.id === id) || null;
}

module.exports = { TEMPLATES, getTemplateById };
