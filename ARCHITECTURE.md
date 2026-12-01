# ARCHITECTURE: JanAwaaz

## 1. High-Level Design
Single-container full-stack Node.js architecture for guaranteed zero-friction Docker startup on port `3000`.
- **Frontend**: React 18 + Vite + Tailwind CSS (compiled into `client/dist` and served directly by Express in production).
- **Backend**: Node.js + Express serving both `/api/*` endpoints and static frontend assets on `PORT=3000`.
- **Voice Layer (Client-Side, Zero Cost, Zero Keys)**:
  - Input: Browser Web Speech API (`SpeechRecognition` / `webkitSpeechRecognition`) with toggleable `hi-IN` (Hindi/Hinglish) and `en-IN` (Indian English).
  - Output: Browser `window.speechSynthesis` for spoken ticket readback and confirmation prompts.
  - Fallback: One-click "Try Voice Sample" buttons + editable transcript box so judges without a microphone (or on non-Chrome browsers) can test the full flow.
- **NLP Extraction Layer (Server-Side)**:
  - Primary (Zero-Key): `server/src/parser/civicParser.js` — custom deterministic Hinglish/Hindi/English NLP engine using weighted lexicons, Devanagari-to-Roman normalization, Indian location pattern matching (Sector, Ward, Chowk, Nagar, Colony, Road, Market, "ke paas"), Hindi/English number & duration extraction ("teen din", "2 hafte", "kal raat"), and urgency hazard scoring.
  - Optional Enhancement: `server/src/parser/aiEnhancer.js` — checks `process.env.GEMINI_API_KEY`. If missing, immediately returns `{ usedAI: false, notice: "AI API key not set — using local Hinglish engine" }` and falls back to `civicParser.js`.
- **Persistence**: Local JSON file (`server/data/complaints.json`) initialized with 4 realistic Indian civic complaints on first boot so the Civic Board is populated immediately.

## 2. Directory Structure
```text
janawaaz/
├── docker-compose.yml
├── Dockerfile
├── .env.example
├── .gitignore
├── README.md
├── PRD.md
├── ARCHITECTURE.md
├── DESIGN.md
├── PHASES.md
├── .cursorrules
├── client/
│   ├── package.json
│   ├── vite.config.js
│   ├── index.html
│   └── src/
│       ├── main.jsx
│       ├── App.jsx
│       ├── hooks/
│       │   └── useVoiceEngine.js      # Web Speech API STT + TTS + voice confirmation listener
│       ├── components/
│       │   ├── Header.jsx             # Brand, language toggle (HI/EN), engine status badge
│       │   ├── VoiceRecorder.jsx      # Giant mic button, animated waveform, sample chips
│       │   ├── TicketPreview.jsx      # Auto-filled form card, editable fields, confirm/readback
│       │   ├── CivicBoard.jsx         # Live searchable/filterable complaint board + upvote
│       │   └── CompareModal.jsx       # Optional "Old 10-Field Form vs JanAwaaz Voice" toggle
│       └── utils/
│           └── api.js
└── server/
    ├── package.json
    ├── data/
    │   └── seedComplaints.json
    └── src/
        ├── index.js                   # Express server + static serving of client/dist
        ├── routes/
        │   └── complaints.js          # REST endpoints
        ├── parser/
        │   ├── lexicons.js            # Hindi/Hinglish/English civic keywords, hazards, numbers
        │   ├── civicParser.js         # Core NLP extraction & formal ticket generator
        │   └── aiEnhancer.js          # Optional Gemini API wrapper with graceful no-key fallback
        └── store/
            └── complaintStore.js      # Safe JSON file read/write + Tracking ID generator
```

## 3. API Contract
- `GET /api/health` -> `{ status: "ok", aiConfigured: boolean, engine: "local-hinglish-v1" | "gemini-enhanced" }`
- `POST /api/parse` -> Body: `{ transcript: string, language: "hi-IN" | "en-IN" }`
  - Returns: `{ parsed: { department, secondaryDepartments, location, duration, urgency, urgencyReason, formalTitle, formalDescription, missingFields, readbackText }, engineUsed, aiNotice }`
- `GET /api/complaints` -> Query: `?department=&status=&search=` -> Returns list of complaints (newest first).
- `POST /api/complaints` -> Creates and persists complaint, returns `{ id: "JAW-2026-XXXX", ... }`.
- `PATCH /api/complaints/:id/upvote` -> Increments citizen support count (`upvotes + 1`).

## 4. Docker & Environment Setup
- `Dockerfile`: Multi-stage build (Stage 1 builds `client/dist`, Stage 2 installs `server` deps and copies `client/dist` into `/app/public`).
- `docker-compose.yml`:
```yaml
services:
  app:
    build: .
    ports:
      - "3000:3000"
    environment:
      - PORT=3000
    volumes:
      - ./server/data:/app/server/data
```
- **Rule**: The app MUST boot cleanly when `.env` does not exist.
