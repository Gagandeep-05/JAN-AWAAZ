# JanAwaaz

A voice-first civic grievance prototype. It turns a spoken complaint into a structured ticket that the user can review, submit to the demo app, and track by ID.

[Watch the demo walkthrough](https://youtu.be/oYZqaf0r9tk)

## What it does

- Accepts voice or typed input in Hindi, Hinglish, English, Marathi, and Tamil.
- Extracts complaint details and suggests the relevant authority. The user can correct details before submitting.
- Stores demo tickets, shows their status history, and provides links to relevant official portals.
- Includes a sandbox officer workflow for assigning and updating tickets.

**Scope:** This is a prototype, not an official government filing integration. A ticket in the app is not confirmation that a government agency received it. Use test data when trying the demo.

## How it fits together

`React client → Express API → parser and authority router → local JSON store`

The standard flow works without an external API key. Voice input depends on browser support; typed input is available as a fallback.

## Run locally

```sh
docker compose up --build
```

Or run from the repository root with Node.js:

```sh
npm run install:all
npm run build
npm start
```

Open [http://localhost:3000](http://localhost:3000). Run `npm test` for the parser tests.

## API at a glance

| Route | Purpose |
| --- | --- |
| `GET /api/health` | Check API status |
| `POST /api/parse` | Turn a transcript into structured fields |
| `POST /api/complaints` | Create a demo ticket |
| `GET /api/complaints/:id` | Get a ticket and its timeline |
