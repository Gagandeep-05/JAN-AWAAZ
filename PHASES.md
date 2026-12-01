# PHASES: 4-Hour Hackathon Sprint Plan (Target Finish: 11:30 PM IST)

## Phase 1: Project Skeleton & Docker Verification (25 mins)
- Initialize `server` (Express) and `client` (Vite + React + Tailwind).
- Create `Dockerfile`, `docker-compose.yml`, and `.env.example`.
- Configure Express to serve `client/dist` on port `3000` and expose `GET /api/health`.
- **Gate**: Run `docker compose up --build` once early or verify `npm run build` + `node server/src/index.js` serves the React app on `http://localhost:3000`.

## Phase 2: Hinglish/Hindi Civic NLP Engine & Store (45 mins)
- Build `server/src/parser/lexicons.js` with rich Indian civic keywords (both Roman Hinglish and Devanagari Hindi + English) for 5 departments, hazard urgency triggers, Indian location markers, and Hindi/English number words.
- Build `server/src/parser/civicParser.js` to extract department, secondary issues, location, duration, urgency, formal title/description, missing fields, and Hindi/English TTS readback text.
- Build `server/src/parser/aiEnhancer.js` with safe `GEMINI_API_KEY` check and zero-key fallback message.
- Build `server/src/store/complaintStore.js` with pre-seeded `seedComplaints.json` and CRUD + upvote routes.
- **Gate**: Test `POST /api/parse` with 3 Hinglish/Hindi/English sentences via `curl`.

## Phase 3: Voice-First Frontend & Civic Board (55 mins)
- Build `useVoiceEngine.js` wrapping Web Speech API (`hi-IN` / `en-IN`), live interim transcripts, TTS readback, and voice confirmation trigger (`haan`, `submit`, `confirm`, `bhejo`).
- Build `VoiceRecorder.jsx` with pulsing mic states + 3 one-click demo sample chips.
- Build `TicketPreview.jsx` showing auto-filled fields, urgency badge, inline editing, Read Back button, and Submit flow with Tracking ID.
- Build `CivicBoard.jsx` with department filters and live upvote button.
- **Gate**: Complete 1 full voice-to-ticket submission end-to-end in Chrome.

## Phase 4: Docker Final Test & GitHub Push (25 mins)
- Delete any local `.env` file and run `docker compose up --build` from scratch.
- Open `http://localhost:3000` in an incognito window and verify:
  - App loads immediately (not a default server page).
  - Zero crashes without API keys; shows clear local-engine notice.
  - Sample chips + mic input + ticket submission + Civic Board persistence all work.
- Push to a **public** GitHub repo with a clean `README.md`.

## Phase 5: Demo Video & Pitch Deck PDF (45 mins)
- Record a crisp 2-minute YouTube video (unlisted or public):
  - 0:00–0:20: The problem (show how painful a 10-field English civic form is).
  - 0:20–1:30: Live voice demo in Hinglish -> instant extraction -> TTS readback -> voice confirmation -> Tracking ID -> appears on Civic Board.
  - 1:30–2:00: Show zero-key local fallback + Docker one-command boot.
- Export 4–6 slide text-first Pitch Deck as PDF covering Problem/Solution, Target Users & Market Size, Dependencies & Fallbacks, and Launch Plan.
- Submit before 11:45 PM IST (15-min safety buffer).
