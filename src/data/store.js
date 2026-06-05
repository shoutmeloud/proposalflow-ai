/* ══════════════════════════════════════════════════════
   src/data/store.js
   In-memory data store — swap for MongoDB/PostgreSQL in production
══════════════════════════════════════════════════════ */

'use strict';

// ── Demo Users ───────────────────────────────────────
// In production: use bcrypt + database
const USERS = [
  {
    id      : 'user_01',
    email   : 'demo@proposalflow.ai',
    password: 'demo1234',
    name    : 'Alex Johnson',
    company : 'Nexus Digital',
    role    : 'Owner',
    avatar  : 'AJ',
  },
  {
    id      : 'user_02',
    email   : 'sarah@proposalflow.ai',
    password: 'sarah1234',
    name    : 'Sarah Miller',
    company : 'Spark Creative',
    role    : 'Director',
    avatar  : 'SM',
  },
];

// ── Proposal Store ───────────────────────────────────
// Map: userId -> Array<Proposal>
const proposalStore = new Map();

// Seed some demo proposals for demo user
const SEED_PROPOSALS = [
  {
    id         : 'prop_seed_01',
    userId     : 'user_01',
    title      : 'E-Commerce Platform Rebuild',
    clientName : 'RetailEdge Inc.',
    templateId : 'web-dev',
    templateName: 'Web & App Development',
    status     : 'sent',
    budget     : '$15,000 – $25,000',
    timeline   : '3 months',
    createdAt  : new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
    updatedAt  : new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
    content    : {
      title   : 'E-Commerce Platform Rebuild Proposal',
      metadata: {
        preparedFor: 'RetailEdge Inc.',
        preparedBy : 'Nexus Digital',
        date       : new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toLocaleDateString(),
        validUntil : new Date(Date.now() + 23 * 24 * 60 * 60 * 1000).toLocaleDateString(),
        budget     : '$15,000 – $25,000',
        timeline   : '3 months',
      },
      sections: [
        { heading: 'Executive Summary',       content: 'We propose a complete rebuild of RetailEdge Inc.\'s e-commerce platform using modern technologies to improve performance, UX, and conversion rates by an estimated 40%.' },
        { heading: 'Understanding Your Needs', content: 'Your current platform suffers from slow load times, a dated mobile experience, and limited integration capabilities with your inventory management system.' },
        { heading: 'Our Proposed Solution',    content: 'We will architect a headless commerce solution using Next.js for the frontend and a composable backend with a modern API layer, delivering sub-2-second load times and a seamless mobile experience.' },
        { heading: 'Deliverables & Scope',     content: '1. Custom storefront (Next.js/React)\n2. API integration layer\n3. Mobile-responsive design system\n4. CMS integration\n5. Analytics dashboard\n6. QA & performance testing\n7. Deployment & DevOps setup' },
        { heading: 'Project Timeline',         content: 'Month 1: Discovery, architecture, design system\nMonth 2: Core development & API integrations\nMonth 3: QA, refinement, launch preparation & go-live' },
        { heading: 'Investment',               content: 'Project investment: $18,500\nPayment terms: 30% upfront, 40% at milestone 2, 30% at launch.\nPost-launch support retainer: $1,200/month (optional).' },
        { heading: 'Why Choose Us',            content: 'Nexus Digital has delivered 40+ e-commerce platforms with an average 35% conversion rate improvement. Our team of senior engineers guarantees on-time delivery backed by our milestone-based contract.' },
        { heading: 'Next Steps',               content: 'Sign this proposal to kick off a free 1-hour discovery call. We can begin within 5 business days of contract execution.' },
      ],
    },
  },
  {
    id         : 'prop_seed_02',
    userId     : 'user_01',
    title      : 'Q3 Growth Marketing Campaign',
    clientName : 'BrightLeaf Wellness',
    templateId : 'digital-marketing',
    templateName: 'Digital Marketing',
    status     : 'draft',
    budget     : '$5,000 – $10,000',
    timeline   : '6 weeks',
    createdAt  : new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    updatedAt  : new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    content    : {
      title   : 'Q3 Growth Marketing Campaign Proposal',
      metadata: {
        preparedFor: 'BrightLeaf Wellness',
        preparedBy : 'Nexus Digital',
        date       : new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toLocaleDateString(),
        validUntil : new Date(Date.now() + 28 * 24 * 60 * 60 * 1000).toLocaleDateString(),
        budget     : '$5,000 – $10,000',
        timeline   : '6 weeks',
      },
      sections: [
        { heading: 'Executive Summary',        content: 'A targeted 6-week multi-channel growth campaign designed to increase BrightLeaf Wellness\'s online customer acquisition by 60% and grow their email list by 2,500 subscribers.' },
        { heading: 'Understanding Your Needs', content: 'BrightLeaf has strong product-market fit but limited digital presence. Your current CAC is too high at $42, and the email list of 1,800 is underutilized.' },
        { heading: 'Our Proposed Solution',    content: 'A 3-channel approach: Meta Ads for top-of-funnel awareness, SEO-optimized content for organic growth, and an automated email nurture sequence to convert leads.' },
        { heading: 'Deliverables & Scope',     content: '1. Meta/Instagram ad campaign (10 creatives)\n2. 6 SEO blog articles\n3. Email automation sequence (5 emails)\n4. Landing page optimization\n5. Weekly performance reports' },
        { heading: 'Project Timeline',         content: 'Weeks 1–2: Strategy, creative production, setup\nWeeks 3–4: Campaign launch, monitoring\nWeeks 5–6: Optimization, scaling, reporting' },
        { heading: 'Investment',               content: 'Campaign management fee: $6,800\nAd spend budget: $3,000–$5,000 (billed separately)\nExpected ROAS: 3.2x based on industry benchmarks.' },
        { heading: 'Why Choose Us',            content: 'We specialize in wellness and DTC brands. Our last 3 wellness clients averaged a 48% reduction in CAC within 60 days.' },
        { heading: 'Next Steps',               content: 'Approve this proposal to receive your custom campaign strategy deck within 48 hours.' },
      ],
    },
  },
];

// Initialize seed data
proposalStore.set('user_01', SEED_PROPOSALS);

// ── Store API ────────────────────────────────────────

function findUserByEmail(email) {
  return USERS.find(u => u.email === email.toLowerCase().trim()) || null;
}

function findUserById(id) {
  return USERS.find(u => u.id === id) || null;
}

function getProposals(userId) {
  return (proposalStore.get(userId) || []).sort(
    (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
  );
}

function getProposalById(userId, proposalId) {
  const proposals = proposalStore.get(userId) || [];
  return proposals.find(p => p.id === proposalId) || null;
}

function saveProposal(userId, proposal) {
  const proposals = proposalStore.get(userId) || [];
  const existing  = proposals.findIndex(p => p.id === proposal.id);
  if (existing >= 0) {
    proposals[existing] = { ...proposals[existing], ...proposal, updatedAt: new Date().toISOString() };
  } else {
    proposals.unshift(proposal);
  }
  proposalStore.set(userId, proposals);
  return proposal;
}

function deleteProposal(userId, proposalId) {
  const proposals = proposalStore.get(userId) || [];
  const filtered  = proposals.filter(p => p.id !== proposalId);
  proposalStore.set(userId, filtered);
  return filtered.length < proposals.length;
}

module.exports = {
  findUserByEmail,
  findUserById,
  getProposals,
  getProposalById,
  saveProposal,
  deleteProposal,
};
