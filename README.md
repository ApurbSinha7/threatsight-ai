# ThreatSight AI — CTEM Platform

A full-stack AI-augmented Continuous Threat Exposure Management platform built with React + Node.js.

## Features

- **Landing Page** — Marketing site with hero, features, how-it-works, CTA
- **Dashboard** — Multi-tab security dashboard with live charts
- **AI Vulnerability Triage** — GPT-4 analyzes CVEs and generates remediation steps
- **AI Report Generator** — Executive, technical, compliance, and remediation reports
- **URL Revalidation** — On-demand security scan of URLs (TLS, headers, findings)
- **AI Chat Assistant** — Floating chat widget for security Q&A

## Quick Start

### Prerequisites
- Node.js 18+ ([nodejs.org](https://nodejs.org))
- npm 9+

### 1. Install & Setup
```
Double-click: setup.bat
```
Or manually:
```bash
npm install
cd frontend && npm install && cd ..
cd backend && npm install && cd ..
cp backend/.env.example backend/.env
```

### 2. (Optional) Add OpenAI API Key
Edit `backend/.env`:
```
OPENAI_API_KEY=sk-your-key-here
```
Without a key, all AI features use rich mock data so you can demo the full platform.

### 3. Start Development
```
Double-click: start-dev.bat
```
Or:
```bash
npm run dev
```

- Frontend: http://localhost:3000
- Backend API: http://localhost:4000
- Health check: http://localhost:4000/api/health

### 4. Login
Use any email + password on the login page (demo mode).

## Project Structure

```
ctem-platform/
├── frontend/               # React + Vite + Tailwind
│   └── src/
│       ├── pages/
│       │   ├── LandingPage.jsx   # Marketing landing page
│       │   ├── LoginPage.jsx     # Auth page
│       │   └── Dashboard.jsx     # Main dashboard shell
│       └── components/
│           ├── AIChatWidget.jsx  # Floating AI chat
│           └── dashboard/
│               ├── OverviewTab.jsx      # Exposure score + charts
│               ├── VulnTriageTab.jsx    # AI vulnerability triage
│               ├── ReportsTab.jsx       # AI report generator
│               └── URLRevalidateTab.jsx # URL security scanner
├── backend/                # Express + Node.js
│   ├── server.js           # Main API server
│   ├── utils/tls.js        # TLS cert checker
│   └── .env.example        # Environment template
├── setup.bat               # Windows setup script
└── start-dev.bat           # Windows dev start script
```

## API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| GET | /api/health | Health check |
| POST | /api/chat | AI chat (OpenAI GPT-4) |
| POST | /api/triage | AI vulnerability triage |
| POST | /api/report | AI report generation |
| POST | /api/revalidate | URL security scan |

## Customization

- **Branding**: Update the company name in `frontend/src/pages/LandingPage.jsx`
- **Colors**: Edit `frontend/tailwind.config.js` (`brand` color palette)
- **Mock data**: Edit the `VULNS` array in `VulnTriageTab.jsx` with your real findings
- **Real data**: Replace mock arrays with API calls to your vulnerability scanner
