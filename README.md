# ProposalFlow AI 🚀
### AI-Powered Proposal Generation Platform

> *"Transform structured business inputs into professional, client-ready proposals in under 60 seconds — powered by Claude AI."*

![Node.js](https://img.shields.io/badge/Node.js-18+-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)
![Express](https://img.shields.io/badge/Express-4.x-000000?style=for-the-badge&logo=express&logoColor=white)
![Claude AI](https://img.shields.io/badge/Claude-Anthropic-CC785C?style=for-the-badge)
![License](https://img.shields.io/badge/License-MIT-7c3aed?style=for-the-badge)

---

## 📸 Overview

ProposalFlow AI is a **full-stack SaaS demo** featuring user authentication, AI proposal generation via Anthropic Claude, and one-click export to PDF and DOCX. Built for developer portfolios targeting roles in AI tooling, document generation, and SaaS.

---

## ✨ Feature Breakdown

| Feature | Details |
|---|---|
| 🔐 **User Auth** | Session-based login with demo accounts; middleware-protected routes |
| 📋 **6 Templates** | Web Dev · Digital Marketing · Software Consulting · SEO · UI/UX · Business Strategy |
| 🤖 **AI Generation** | Claude `claude-sonnet-4-6` writes full structured proposals from a form input |
| 📄 **PDF Export** | Professionally styled PDF via PDFKit — branded cover page, sections, footer |
| 📝 **DOCX Export** | Word document via `docx` npm package — styled with headings, metadata grid |
| 📁 **Proposal History** | Per-user proposal list with status tracking (Draft/Sent/Accepted/Declined) |
| 🎨 **SaaS UI** | Multi-step generator, document preview, animated generation state, dark theme |

---

## 🛠 Tech Stack

**Backend**
- **Node.js 18+** + **Express 4** — REST API server
- **@anthropic-ai/sdk** — Claude AI for proposal generation
- **pdfkit** — Programmatic PDF generation
- **docx** — Word document generation
- **express-session** — Session-based authentication
- **uuid** — Unique proposal IDs

**Frontend**
- Vanilla **HTML5 / CSS3 / JavaScript** (no framework — clean and portable)
- **Inter** + **JetBrains Mono** via Google Fonts
- SPA with multi-step form and live document preview

---

## 🚀 Quick Start

### 1. Clone & install
```bash
git clone https://github.com/YOUR_USERNAME/proposalflow-ai.git
cd proposalflow-ai
npm install
```

### 2. Configure environment
```bash
cp .env.example .env
# Edit .env and add your ANTHROPIC_API_KEY
```

### 3. Run
```bash
npm run dev     # development (nodemon)
npm start       # production
```

Open [http://localhost:3000](http://localhost:3000)

---

## 🔑 Demo Credentials

| Email | Password | User |
|---|---|---|
| `demo@proposalflow.ai` | `demo1234` | Alex Johnson, Nexus Digital |
| `sarah@proposalflow.ai` | `sarah1234` | Sarah Miller, Spark Creative |

---

## 📁 Project Structure

```
proposalflow-ai/
│
├── server.js                    ← Express app + middleware setup
├── package.json
├── .env.example                 ← Copy to .env
│
├── src/
│   ├── routes/
│   │   ├── auth.js              ← POST /login, POST /logout, GET /me
│   │   ├── proposals.js         ← GET/POST/PATCH/DELETE proposals + AI generate
│   │   └── export.js            ← GET /:id/pdf, GET /:id/docx
│   │
│   ├── services/
│   │   ├── claudeService.js     ← Anthropic API — generates JSON proposal
│   │   ├── pdfService.js        ← PDFKit — styled PDF generation
│   │   └── docxService.js       ← docx npm — Word document generation
│   │
│   ├── data/
│   │   ├── store.js             ← In-memory user/proposal store (+ seed data)
│   │   └── templates.js         ← 6 proposal template definitions
│   │
│   └── middleware/
│       └── auth.js              ← requireAuth session guard
│
└── public/
    ├── index.html               ← SPA shell (all views)
    ├── styles.css               ← Full design system
    └── app.js                   ← Frontend logic (auth, views, API calls)
```

---

## 🔌 API Reference

### Auth
```
POST   /api/auth/login          { email, password } → { user }
POST   /api/auth/logout
GET    /api/auth/me             → { user }
```

### Proposals
```
GET    /api/proposals           → { proposals[] }   (list summaries)
GET    /api/proposals/templates → { templates[] }
GET    /api/proposals/:id       → { proposal }      (full content)
POST   /api/proposals/generate  { templateId, yourCompany, clientCompany, ... } → { proposal }
PATCH  /api/proposals/:id/status { status } → { proposal }
DELETE /api/proposals/:id
```

### Export
```
GET    /api/export/:id/pdf      → PDF file download
GET    /api/export/:id/docx     → DOCX file download
```

---

## 🤖 AI Proposal Generation

Claude receives a structured prompt containing:
- Template type and focus areas
- Company + client details  
- Project description, budget, timeline, tone preference

Claude returns a **JSON object** with a `sections` array. Each section has a `heading` and `content` field — used to render the preview and generate PDF/DOCX exports.

**Prompt engineering highlights:**
- System prompt establishes expert proposal writer persona
- User prompt specifies exact JSON output schema
- Includes template-specific focus areas per proposal type
- Tone parameter adjusts language register

---

## 🔄 Upgrading to Production

| Concern | Recommended solution |
|---|---|
| **Database** | Replace `src/data/store.js` with PostgreSQL (Prisma) or MongoDB (Mongoose) |
| **Auth** | Upgrade to JWT + refresh tokens or use NextAuth / Clerk |
| **Passwords** | Add `bcrypt` hashing — currently plaintext for demo only |
| **File storage** | Store generated PDFs/DOCX in S3 instead of generating on-the-fly |
| **Rate limiting** | Add `express-rate-limit` to protect `/api/proposals/generate` |
| **Streaming** | Use `client.messages.stream()` for streamed proposal generation UX |
| **Multi-tenancy** | Add organizations/workspaces layer on top of per-user data |

---

## 🎨 Design System

```
Primary  #7c3aed (violet — AI/intelligence)
Green    #10b981 (accepted, success)
Amber    #f59e0b (sent, pending)
Red      #ef4444 (declined, error)
Surface  #13131e / #1b1b2a
Font     Inter (UI) + JetBrains Mono (code/badges)
```

---

## 🏆 Perfect For

- 💼 Portfolio demos for **AI tooling**, **SaaS**, **document generation** roles
- 🤖 Showcasing **Anthropic/OpenAI API integration** competency
- 📄 Base for a real **proposal / contract generation** product
- 🎓 Full-stack Node.js + AI reference project

---

## 📝 License

MIT License — free to use, fork, and adapt.

---

<div align="center">
  <sub>Built as a portfolio demo · ProposalFlow AI · 2025</sub>
</div>
