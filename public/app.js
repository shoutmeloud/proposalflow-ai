/* ══════════════════════════════════════════════════════
   ProposalFlow AI — app.js
   Frontend SPA logic
══════════════════════════════════════════════════════ */

'use strict';

// ── App State ─────────────────────────────────────────
const state = {
  user           : null,
  proposals      : [],
  templates      : [],
  selectedTemplate: null,
  currentProposal : null,
};

// ── Utility: API fetch wrapper ────────────────────────
async function api(path, options = {}) {
  const res = await fetch('/api' + path, {
    credentials: 'include',
    headers    : { 'Content-Type': 'application/json', ...options.headers },
    ...options,
    body: options.body ? JSON.stringify(options.body) : undefined,
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || `Request failed (${res.status})`);
  return data;
}

// ── View management ───────────────────────────────────
function showView(id) {
  document.querySelectorAll('.view').forEach(v => {
    v.classList.remove('active');
    v.classList.add('hidden');
  });
  const target = document.getElementById(id);
  target.classList.remove('hidden');
  target.classList.add('active');
}

function showNav(show) {
  const nav = document.getElementById('app-nav');
  nav.classList.toggle('hidden', !show);
}

// ══════════════════════════════════════════════════════
// AUTH
// ══════════════════════════════════════════════════════
async function checkSession() {
  try {
    const { user } = await api('/auth/me');
    state.user = user;
    setNavUser(user);
    showNav(true);
    await showDashboard();
  } catch {
    showView('view-login');
    showNav(false);
  }
}

function setNavUser(user) {
  el('nav-avatar').textContent        = user.avatar || user.name.slice(0,2).toUpperCase();
  el('nav-user-name').textContent     = user.name;
  el('nav-user-company').textContent  = user.company;
}

async function handleLogin() {
  const email    = el('login-email').value.trim();
  const password = el('login-password').value;
  const btn      = el('login-btn');
  const errEl    = el('login-error');

  if (!email || !password) {
    return showError(errEl, 'Please enter your email and password.');
  }

  errEl.classList.add('hidden');
  btn.classList.add('loading');
  btn.disabled = true;

  try {
    const { user } = await api('/auth/login', { method: 'POST', body: { email, password } });
    state.user = user;
    setNavUser(user);
    showNav(true);
    await showDashboard();
  } catch (err) {
    showError(errEl, err.message);
  } finally {
    btn.classList.remove('loading');
    btn.disabled = false;
  }
}

async function handleLogout() {
  try { await api('/auth/logout', { method: 'POST' }); } catch {}
  state.user = null;
  state.proposals = [];
  showNav(false);
  showView('view-login');
}

// ══════════════════════════════════════════════════════
// DASHBOARD
// ══════════════════════════════════════════════════════
async function showDashboard() {
  setBreadcrumb('My Proposals');
  showView('view-dashboard');

  try {
    const { proposals } = await api('/proposals');
    state.proposals = proposals;
    renderDashboard();
  } catch (err) {
    console.error('Failed to load proposals:', err.message);
  }
}

function renderDashboard() {
  const proposals = state.proposals;

  // Stats
  el('stat-total').textContent    = proposals.length;
  el('stat-accepted').textContent = proposals.filter(p => p.status === 'accepted').length;
  el('stat-sent').textContent     = proposals.filter(p => p.status === 'sent').length;
  el('stat-draft').textContent    = proposals.filter(p => p.status === 'draft').length;

  const grid  = el('proposals-grid');
  const empty = el('proposals-empty');

  if (proposals.length === 0) {
    grid.innerHTML = '';
    empty.classList.remove('hidden');
    return;
  }

  empty.classList.add('hidden');
  grid.innerHTML = proposals.map(p => proposalCardHTML(p)).join('');

  // Attach events
  grid.querySelectorAll('.proposal-card').forEach(card => {
    card.addEventListener('click', e => {
      if (e.target.closest('.pc-actions button')) return;
      openProposal(card.dataset.id);
    });
  });

  grid.querySelectorAll('.btn-delete').forEach(btn => {
    btn.addEventListener('click', e => {
      e.stopPropagation();
      confirmDelete(btn.dataset.id);
    });
  });
}

const TEMPLATE_ICONS = {
  'web-dev'           : '💻',
  'digital-marketing' : '📱',
  'software-consulting': '🔧',
  'seo-content'       : '🎯',
  'ui-ux-design'      : '🎨',
  'business-strategy' : '📈',
};

function proposalCardHTML(p) {
  const icon    = TEMPLATE_ICONS[p.templateId] || '📄';
  const dateStr = new Date(p.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  return `
    <div class="proposal-card" data-id="${p.id}">
      <div class="pc-header">
        <div class="pc-icon">${icon}</div>
        <span class="pc-status ${p.status}">${p.status.toUpperCase()}</span>
      </div>
      <div>
        <div class="pc-title">${esc(p.title)}</div>
        <div class="pc-client">for ${esc(p.clientName)}</div>
      </div>
      <div class="pc-preview">${esc(p.preview || '')}</div>
      <div class="pc-meta">
        <div class="pc-meta-item">
          <svg width="11" height="11" viewBox="0 0 20 20" fill="currentColor"><path fill-rule="evenodd" d="M6 2a1 1 0 00-1 1v1H4a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V6a2 2 0 00-2-2h-1V3a1 1 0 10-2 0v1H7V3a1 1 0 00-1-1zm0 5a1 1 0 000 2h8a1 1 0 100-2H6z" clip-rule="evenodd"/></svg>
          ${dateStr}
        </div>
        <div class="pc-meta-item">
          <svg width="11" height="11" viewBox="0 0 20 20" fill="currentColor"><path fill-rule="evenodd" d="M4 4a2 2 0 00-2 2v4a2 2 0 002 2V6h10a2 2 0 00-2-2H4zm2 6a2 2 0 012-2h8a2 2 0 012 2v4a2 2 0 01-2 2H8a2 2 0 01-2-2v-4zm6 4a2 2 0 100-4 2 2 0 000 4z" clip-rule="evenodd"/></svg>
          ${esc(p.budget || 'TBD')}
        </div>
        <span class="pc-tag">${esc(p.templateName || p.templateId)}</span>
      </div>
      <div class="pc-actions">
        <button class="btn btn-ghost btn-sm" onclick="openProposal('${p.id}')">View →</button>
        <button class="btn btn-ghost btn-sm btn-delete" data-id="${p.id}" style="color:var(--red)">Delete</button>
      </div>
    </div>`;
}

async function openProposal(id) {
  try {
    const { proposal } = await api(`/proposals/${id}`);
    state.currentProposal = proposal;
    renderPreview(proposal);
    setBreadcrumb(`Preview — ${proposal.title}`);
    showView('view-preview');
  } catch (err) {
    alert('Could not load proposal: ' + err.message);
  }
}

async function confirmDelete(id) {
  if (!confirm('Delete this proposal? This cannot be undone.')) return;
  try {
    await api(`/proposals/${id}`, { method: 'DELETE' });
    state.proposals = state.proposals.filter(p => p.id !== id);
    renderDashboard();
  } catch (err) {
    alert('Delete failed: ' + err.message);
  }
}

// ══════════════════════════════════════════════════════
// GENERATOR
// ══════════════════════════════════════════════════════
async function showGenerator() {
  setBreadcrumb('New Proposal');
  resetGenerator();
  showView('view-generator');

  // Load templates if needed
  if (state.templates.length === 0) {
    try {
      const { templates } = await api('/proposals/templates');
      state.templates = templates;
    } catch {
      state.templates = getFallbackTemplates();
    }
  }

  renderTemplateGrid();
}

function resetGenerator() {
  state.selectedTemplate = null;

  // Reset step indicators
  document.querySelectorAll('.step-item').forEach(s => {
    s.classList.remove('active', 'complete');
  });
  document.querySelectorAll('.step-line').forEach(l => l.classList.remove('active'));
  document.querySelector('.step-item[data-step="1"]').classList.add('active');

  // Reset step panels
  document.querySelectorAll('.gen-step').forEach(s => s.classList.remove('active'));
  el('step-1').classList.add('active');

  // Reset form
  ['f-your-company','f-your-name','f-client-company','f-client-name',
   'f-project-title','f-project-desc','f-requirements'].forEach(id => {
    const inp = el(id);
    if (inp) inp.value = '';
  });

  el('f-budget').selectedIndex  = 0;
  el('f-timeline').selectedIndex = 0;
  el('f-tone').selectedIndex    = 0;
  el('form-error').classList.add('hidden');
  el('step1-next').disabled = true;
}

function renderTemplateGrid() {
  const grid = el('template-grid');
  grid.innerHTML = state.templates.map(t => `
    <div class="template-card" data-id="${t.id}" onclick="selectTemplate('${t.id}')">
      <div class="tmpl-icon">${t.icon}</div>
      <div class="tmpl-name">${esc(t.name)}</div>
      <div class="tmpl-desc">${esc(t.description)}</div>
    </div>`).join('');
}

function selectTemplate(id) {
  state.selectedTemplate = id;
  document.querySelectorAll('.template-card').forEach(c => {
    c.classList.toggle('selected', c.dataset.id === id);
  });
  el('step1-next').disabled = false;
}

function goToStep(num) {
  // Validate step 1 before proceeding
  if (num === 2 && !state.selectedTemplate) return;

  // Validate step 2 before proceeding to generate
  if (num === 3) {
    const valid = validateDetailsForm();
    if (!valid) return;
    runGeneration();
    return;
  }

  // Update step indicators
  document.querySelectorAll('.step-item').forEach(s => {
    const sn = parseInt(s.dataset.step);
    s.classList.toggle('active', sn === num);
    s.classList.toggle('complete', sn < num);
  });

  document.querySelectorAll('.step-line').forEach((l, i) => {
    l.classList.toggle('active', i < num - 1);
  });

  // Show correct panel
  document.querySelectorAll('.gen-step').forEach(s => s.classList.remove('active'));
  el(`step-${num}`).classList.add('active');

  // Pre-fill company from user
  if (num === 2 && state.user && !el('f-your-company').value) {
    el('f-your-company').value = state.user.company || '';
    el('f-your-name').value    = state.user.name    || '';
  }
}

function validateDetailsForm() {
  const fields = [
    { id: 'f-your-company',   label: 'Your Company Name' },
    { id: 'f-client-company', label: 'Client Company' },
    { id: 'f-project-title',  label: 'Project Title' },
    { id: 'f-project-desc',   label: 'Project Description' },
  ];

  for (const f of fields) {
    if (!el(f.id).value.trim()) {
      showError(el('form-error'), `"${f.label}" is required.`);
      el(f.id).focus();
      return false;
    }
  }

  el('form-error').classList.add('hidden');
  return true;
}

async function generateProposal() {
  goToStep(3);
}

async function runGeneration() {
  // Update indicators to step 3
  document.querySelectorAll('.step-item').forEach(s => {
    const sn = parseInt(s.dataset.step);
    s.classList.toggle('active', sn === 3);
    s.classList.toggle('complete', sn < 3);
  });
  document.querySelectorAll('.step-line').forEach(l => l.classList.add('active'));
  document.querySelectorAll('.gen-step').forEach(s => s.classList.remove('active'));
  el('step-3').classList.add('active');

  // Animate generation steps
  const gstepIds  = ['gstep-1','gstep-2','gstep-3','gstep-4','gstep-5'];
  const intervals = [600, 1200, 2000, 3000, 4200];
  gstepIds.forEach((id, i) => {
    el(id).classList.remove('active','complete');
    setTimeout(() => {
      if (i > 0) el(gstepIds[i-1]).classList.replace('active','complete');
      el(id).classList.add('active');
    }, intervals[i]);
  });

  const payload = {
    templateId        : state.selectedTemplate,
    yourCompany       : el('f-your-company').value.trim(),
    yourName          : el('f-your-name').value.trim(),
    clientCompany     : el('f-client-company').value.trim(),
    clientName        : el('f-client-name').value.trim(),
    projectTitle      : el('f-project-title').value.trim(),
    projectDescription: el('f-project-desc').value.trim(),
    budget            : el('f-budget').value,
    timeline          : el('f-timeline').value,
    keyRequirements   : el('f-requirements').value.trim(),
    tone              : el('f-tone').value,
  };

  try {
    const { proposal } = await api('/proposals/generate', { method: 'POST', body: payload });

    // Mark last gstep complete
    el(gstepIds[gstepIds.length - 1]).classList.replace('active','complete');
    await sleep(400);

    state.currentProposal = proposal;
    // Refresh proposals list
    const { proposals } = await api('/proposals');
    state.proposals = proposals;

    renderPreview(proposal);
    setBreadcrumb(`Preview — ${proposal.title}`);
    showView('view-preview');

  } catch (err) {
    // Return to form with error
    goToStep(2);
    document.querySelectorAll('.gen-step').forEach(s => s.classList.remove('active'));
    el('step-2').classList.add('active');
    document.querySelector('.step-item[data-step="2"]').classList.add('active');
    document.querySelector('.step-item[data-step="3"]').classList.remove('active','complete');

    const errEl = el('form-error');
    showError(errEl, err.message || 'AI generation failed. Please check your API key and try again.');
  }
}

// ══════════════════════════════════════════════════════
// PREVIEW
// ══════════════════════════════════════════════════════
function renderPreview(proposal) {
  const { content, clientName, status } = proposal;
  const meta = content?.metadata || {};

  // Toolbar
  el('preview-title-label').textContent = content?.title || proposal.title;
  el('preview-client-tag').textContent  = `for ${meta.preparedFor || clientName}`;
  el('preview-status-select').value     = status || 'draft';

  // Build document HTML
  const metaItems = [
    { label: 'Prepared For', val: meta.preparedFor || clientName },
    { label: 'Prepared By',  val: meta.preparedBy  || '' },
    { label: 'Date',         val: meta.date         || '' },
    { label: 'Valid Until',  val: meta.validUntil   || '30 days' },
  ];

  const docHTML = `
    <div class="doc-cover">
      <div class="doc-cover-badge">${esc(meta.preparedBy || 'Proposal')}</div>
      <h1 class="doc-cover-title">${esc(content.title || proposal.title)}</h1>
      <p class="doc-cover-for">Prepared for <strong>${esc(meta.preparedFor || clientName)}</strong></p>
      <div class="doc-meta-grid">
        ${metaItems.map(m => `
          <div class="doc-meta-item">
            <div class="dmi-label">${esc(m.label)}</div>
            <div class="dmi-val">${esc(m.val || '—')}</div>
          </div>`).join('')}
      </div>
    </div>

    <div class="doc-body">
      ${(content.sections || []).map((section, idx) => `
        <div class="doc-section">
          <div class="doc-section-heading">
            <div class="doc-section-num">${idx + 1}</div>
            ${esc(section.heading)}
          </div>
          <div class="doc-section-content">${esc(section.content)}</div>
        </div>`).join('')}
    </div>

    <div class="doc-footer">
      <span class="doc-footer-brand">${esc(meta.preparedBy || 'ProposalFlow AI')}</span>
      <span>Confidential · ${esc(meta.date || '')}</span>
      <span>Valid until ${esc(meta.validUntil || '30 days from date')}</span>
    </div>`;

  el('proposal-document').innerHTML = docHTML;
}

async function updateStatus(status) {
  if (!state.currentProposal) return;
  try {
    const { proposal } = await api(
      `/proposals/${state.currentProposal.id}/status`,
      { method: 'PATCH', body: { status } }
    );
    state.currentProposal = { ...state.currentProposal, status };
    // Update in proposals list
    const idx = state.proposals.findIndex(p => p.id === proposal.id);
    if (idx >= 0) state.proposals[idx] = { ...state.proposals[idx], status };
  } catch (err) {
    alert('Status update failed: ' + err.message);
  }
}

function downloadExport(format) {
  if (!state.currentProposal) return;
  const url = `/api/export/${state.currentProposal.id}/${format}`;
  const a   = document.createElement('a');
  a.href    = url;
  a.download = '';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
}

// ══════════════════════════════════════════════════════
// UTILITIES
// ══════════════════════════════════════════════════════
function el(id) { return document.getElementById(id); }

function esc(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function showError(el, msg) {
  el.textContent = msg;
  el.classList.remove('hidden');
}

function setBreadcrumb(text) {
  el('nav-breadcrumb').textContent = text;
}

function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }

function getFallbackTemplates() {
  return [
    { id: 'web-dev',            name: 'Web & App Development',  description: 'Websites, web apps, e-commerce',      icon: '💻' },
    { id: 'digital-marketing',  name: 'Digital Marketing',      description: 'Campaigns, social, ads, email',        icon: '📱' },
    { id: 'software-consulting',name: 'Software Consulting',     description: 'Advisory, architecture, audits',       icon: '🔧' },
    { id: 'seo-content',        name: 'SEO & Content Strategy', description: 'SEO, blog strategy, content marketing', icon: '🎯' },
    { id: 'ui-ux-design',       name: 'UI/UX Design',           description: 'Design systems, UX audits, interfaces', icon: '🎨' },
    { id: 'business-strategy',  name: 'Business Strategy',      description: 'Growth strategy, market analysis',      icon: '📈' },
  ];
}

// ══════════════════════════════════════════════════════
// EVENT LISTENERS
// ══════════════════════════════════════════════════════
document.addEventListener('DOMContentLoaded', () => {

  // Login
  el('login-btn').addEventListener('click', handleLogin);
  el('login-email').addEventListener('keydown',    e => e.key === 'Enter' && handleLogin());
  el('login-password').addEventListener('keydown', e => e.key === 'Enter' && handleLogin());

  // Logout
  el('logout-btn').addEventListener('click', handleLogout);

  // New proposal button
  el('new-proposal-btn').addEventListener('click', showGenerator);

  // Generate button
  el('generate-btn').addEventListener('click', generateProposal);

  // Nav logo click → dashboard
  document.querySelector('.nav-logo').addEventListener('click', () => {
    if (state.user) showDashboard();
  });

  // Check existing session
  checkSession();
});

// Expose for inline HTML onclick handlers
window.showDashboard    = showDashboard;
window.showGenerator    = showGenerator;
window.openProposal     = openProposal;
window.goToStep         = goToStep;
window.selectTemplate   = selectTemplate;
window.generateProposal = generateProposal;
window.updateStatus     = updateStatus;
window.downloadExport   = downloadExport;
