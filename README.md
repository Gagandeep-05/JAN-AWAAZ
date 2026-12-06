# JanAwaaz — Voice-First Civic Complaint Filing & Governance MVP

> **"Bolo, Form Khud Bharega"** — Replace 10-field English municipal complaint forms with a single natural voice conversation in Hindi, Hinglish, Marathi, Tamil, or English.

## Demo Video

Watch the JanAwaaz walkthrough and live demo: https://youtu.be/oYZqaf0r9tk

JanAwaaz is a **zero-key, committee-ready civic grievance MVP** built for Indian citizens and municipal governance teams. Citizens tap one microphone button, speak naturally in their regional language, capture optional GPS + photo proof, hear an automated readback, and confirm verbally or with one tap to file and route their ticket to **CPGRAMS** or the mapped **State/ULB Portal**.

---

## Key Pitch-Ready Capabilities

- **4 Regional Languages + Hinglish**: Native voice input, TTS readback, UI labels, and local NLP parsing for **Hindi (`hi-IN`)**, **English (`en-IN`)**, **Marathi (`mr-IN`)**, and **Tamil (`ta-IN`)**.
- **Zero-Key Local Boot**: Runs end-to-end with **no `.env` file and no external API keys** using a deterministic Indian civic NLP engine (`server/src/parser/civicParser.js`). Optionally upgrades with `GEMINI_API_KEY`.
- **Landing Page & Multi-View App**:
  - **Home**: Hero pitch overview, live civic metrics, 3-step architecture explainer, and 1-click multilingual demo scenarios.
  - **File by Voice**: Voice intake studio, 6 Quick Voice Demo chips (no mic needed), Auto-GPS + City/State selector, duplicate detection alert, and optional compressed photo upload.
  - **Track Status**: Dedicated Tracking ID lookup (`JAW-2026-XXXX`), **My Complaints** (when OTP-verified), 4-stage progress timeline (`Filed` → `Assigned` → `In Progress` → `Resolved`), downloadable grievance packet (`.txt`), and **Escalate to Senior Officer**.
  - **Civic Board**: Searchable, department/status-filterable public board with **"Support"** upvoting.
  - **Officer Portal**: 1-click sandbox login (`Ward Junior Engineer` / `Municipal Commissioner`) to assign engineers, add field remarks, and transition ticket statuses live.
- **Smart CPGRAMS & State Authority Router**: Maps Central infrastructure issues (`National Highway`, `Railways`, `Post`, etc.) to **CPGRAMS (DARPG)** and urban civic issues to the respective State/ULB portal (**Delhi PGMS**, **Haryana CM Window / MCG**, **Maharashtra Aaple Sarkar / PMC / BMC**, **TN CM Helpline / GCC**, **BBMP Sahaaya**, **UP Jansunwai**, **Rajasthan Sampark**, **GHMC**) with target SLA hours and escalation hierarchy.
- **Guest Accessibility + Optional Mobile OTP**: Zero-barrier guest filing plus optional 10-digit Mobile OTP verification for personal ticket history.

---

## Quick Start

### Option 1: Single-Command Docker

```bash
docker compose up --build
```

Open [http://localhost:3000](http://localhost:3000).

### Option 2: Local Node.js (v20+ / v22)

```bash
npm run install:all
npm run build
npm start
```

Open [http://localhost:3000](http://localhost:3000).

---

## API Reference

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/health` | Server health, engine status, and supported languages |
| `GET` | `/api/authorities` | Supported city/state jurisdiction presets |
| `POST` | `/api/parse` | Parse transcript into structured ticket, authority route, and duplicate matches |
| `GET` | `/api/complaints` | List complaints (`?department=&status=&search=&phone=&state=`) + KPI stats |
| `GET` | `/api/complaints/:id` | Fetch single complaint with full timeline and authority routing |
| `POST` | `/api/complaints` | Create and route a new complaint (`JAW-YYYY-XXXX`) |
| `PATCH` | `/api/complaints/:id/upvote` | Increment citizen support count |
| `PATCH` | `/api/complaints/:id/status` | Officer status update (`Filed`, `Assigned`, `In Progress`, `Resolved`) |
| `POST` | `/api/complaints/:id/escalate` | Escalate an unresolved ticket to the senior officer |

---

## Tests

```bash
npm test
```

Runs `node --test server/tests/*.test.js` covering Hinglish, Devanagari Hindi, English, Marathi, Tamil, missing-location follow-ups, CPGRAMS Central routing, and zero-key fallback.
