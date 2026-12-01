# DESIGN: JanAwaaz

## 1. Visual Identity & Tone
- **Theme**: Civic-trust modern India — clean off-white canvas (`#F8FAFC`), deep navy headers (`#0F172A`), saffron-orange primary action mic (`#EA580C`), and crisp emerald confirmations (`#059669`).
- **Accessibility**: Large tap targets (minimum 48px), high-contrast typography, clear iconography, and minimal jargon so both first-time smartphone users and hackathon judges grasp the flow in 3 seconds.

## 2. Layout Structure (Single-Page, Two-Column on Desktop / Stacked on Mobile)
- **Top Bar**:
  - Left: **JanAwaaz** logo + tagline *"Bolo, Form Khud Bharega"*
  - Right: Language pill (`हिंदी / Hinglish` | `English`) + Engine status badge (`Local Voice Engine • No Key Needed` or `AI Key Not Set — Local Mode`).
- **Hero / Left Column — Voice Intake Studio**:
  1. **Giant Central Mic Button**:
     - Idle: Saffron circle with mic icon + *"Tap & Speak Your Complaint"*
     - Listening: Pulsing concentric rings + live waveform animation + real-time interim transcript streaming below.
     - Confirming: Green highlight prompting *"Say 'Haan submit karo' or tap Submit"*.
  2. **Quick Voice Demo Chips** (for mic-less testing & fast demos):
     - *"Streetlight + Kachra (Hinglish)"*
     - *"Paani ki pipeline leak (Hindi)"*
     - *"Deep pothole near school (English)"*
  3. **Live Editable Transcript Box** + *"Analyze Complaint"* button (auto-triggers when speech stops, also manually triggerable).
- **Right Column — Auto-Filled Formal Ticket Card**:
  - Starts with a clean empty state showing the 6 fields waiting to be filled by voice.
  - Once parsed, fields animate into place:
    - Department Badge (color-coded by department) + Urgency Pill (`CRITICAL` red, `HIGH` orange, `MEDIUM` amber, `LOW` slate)
    - Extracted Location & Duration chips
    - Formal Municipal Title & Description (editable if user wants to tweak)
    - Action Row: **Read Back Aloud** | **Confirm & File Ticket** | **Re-record**
  - On Submit: Shows green confirmation banner with copyable Tracking ID (`JAW-2026-XXXX`) and speaks confirmation aloud.
- **Bottom Section — Live Civic Issue Board**:
  - Department filter pills (`All`, `Electricity`, `Sanitation`, `Roads`, `Water Supply`, `Drainage`)
  - Compact cards displaying Tracking ID, Department, Urgency, Location, Formal Title, Timestamp, Status badge, and a **"Support (N)"** button.

## 3. Voice State Machine (UX Clarity)
`IDLE` -> `LISTENING` -> `PARSING` -> `REVIEW_AND_CONFIRM` (TTS reads ticket, optional voice confirm) -> `SUBMITTED`
