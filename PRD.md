# PRD: JanAwaaz — Voice-First Civic Complaint Filing for India

## 1. Problem Statement
Filing a municipal complaint in India (CPGRAMS, Swachhata, state portals) requires navigating 10+ English form fields, dropdown menus, ward numbers, and formal text descriptions. Millions of Hindi/Hinglish-speaking citizens, senior citizens, and daily-wage workers abandon complaints because the interfaces are form-heavy and English-first.

## 2. Solution
JanAwaaz replaces the entire civic complaint form with a single voice conversation. A citizen taps one large mic button, speaks naturally in Hindi, Hinglish, or English, listens to an automated voice readback of their structured ticket, and says **"Haan, submit karo"** (or taps Confirm) to file it and receive a tracking ID.

## 3. Core End-to-End Flow (MVP Scope)
1. **Speak**: User taps the Mic button (or clicks a sample voice scenario for mic-less testing) and speaks naturally:
   > *"Sector 14 market ke paas teen din se streetlight kharab hai aur kachra jama hai."*
2. **Understand & Auto-Fill**: The backend parses the transcript in real time and extracts:
   - **Primary Department** (Electricity, Sanitation, Roads, Water Supply, Drainage) + secondary tags if multiple issues are mentioned
   - **Location / Landmark** (e.g., "Sector 14 Market")
   - **Duration** (e.g., "3 days")
   - **Urgency Level** (Critical / High / Medium / Low) with reason
   - **Formal Complaint Draft** (clean municipal-ready title & description)
3. **Voice Readback & Confirmation**:
   - The app speaks back a concise summary in Hindi/Hinglish or English using Browser TTS.
   - User can say **"Haan, submit karo"** / **"Confirm"** to submit, or **"Badlo"** / **"Cancel"** to edit/re-record.
   - If a critical field (like Location) is missing, the app asks a targeted voice follow-up question.
4. **Track & Community Board**:
   - Generates a unique Tracking ID (e.g., `JAW-2026-4821`).
   - Adds the complaint immediately to the **Live Civic Issue Board** with department filters, upvote/support counter ("Me Too"), and status tracking (`Filed` -> `Assigned` -> `Resolved`).

## 4. Non-Negotiable Hackathon Constraints
- **Zero-Key Boot**: Must start and complete the entire voice-to-ticket flow with NO API keys configured.
- **Optional AI Mode**: If `GEMINI_API_KEY` is provided in `.env`, enhance parsing with Gemini; if missing, run seamlessly on the built-in Hinglish NLP parser and display a subtle badge: `"Local Voice Engine Active (AI API key not set)"`.
- **Single-Command Docker**: `docker compose up --build` exposes the live app on `http://localhost:3000`.
- **Original Code**: Custom Hinglish/Hindi civic NLP parser, voice state machine, Express REST API, and React UI (400+ lines of original code).

## 5. Out of Scope (Save for Finale)
- User authentication / OTP login
- Real municipal portal API integrations
- Map pin-dropping or photo uploads
