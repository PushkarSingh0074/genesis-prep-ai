# Genesis Prep AI

**Practice interviews with an AI that asks, listens, scores and coaches.**

**Live app:** https://genesis-prep-ai-2.onrender.com · **API health:** https://genesis-prep-ai-1.onrender.com/api/health

The app runs on Render's free tier, so it sleeps when idle and the first load can take about a minute. The code in this repository is exactly what is deployed from `main`.

![Genesis Prep AI landing page](screenshots/landing.jpg)

## The problem

Practising for interviews alone is hard: you do not get realistic questions for a company and level, you cannot tell how you sound, and nobody scores your answers. Genesis Prep AI creates the questions, takes your answers by voice or text, scores them in four areas, and tracks your progress over time.

## What it does

- **Interviews for a company, round type and difficulty.** Choose Amazon, Google, Microsoft, Meta or Apple; Technical, HR, Mixed or Resume Based; Easy, Medium or Hard. Gemini writes the questions.
- **Voice or text.** Voice mode reads the question aloud and listens through the browser's speech recognition.
- **Scores per answer and per interview** for technical knowledge, communication, confidence and problem solving, with written feedback, strengths and improvements. The overall score is calculated by the server, not by the AI.
- **Speech measurements (voice mode).** Words per minute, filler words and pauses of 1.5 s or more are counted in code and shown separately from the AI scores.
- **Resume upload.** A PDF gets an ATS score, skills gaps and recommendations, and can be used for Resume Based rounds.
- **Progress tracking.** Dashboard, analytics trend, history, streaks, achievements and a downloadable PDF report.
- Light and dark theme, phone and desktop layouts.

## Screenshots

All screenshots use made-up sample data created for this page.

| | |
|---|---|
| ![Dashboard](screenshots/dashboard.jpg) **Dashboard** | ![Interview mode](screenshots/interview-mode.jpg) **Voice or text** |
| ![Report](screenshots/results.jpg) **Report** | ![Speech measurements](screenshots/results-voice.jpg) **Speech measurements (not AI scored)** |
| ![Analytics](screenshots/analytics.jpg) **Analytics** | ![History](screenshots/history.jpg) **History** |
| ![Login](screenshots/login.jpg) **Sign in** | ![Phone dashboard](screenshots/dashboard-phone.jpg) **Phone layout** |

## How the AI works (in simple words)

1. **Questions.** The server sends Gemini the company style, round type and difficulty and asks for a fixed number of questions as JSON. For resume rounds it also sends the text of the resume you uploaded (read from the server, never from the browser).
2. **Scoring.** For each answer, Gemini returns four scores from 0 to 100, short feedback, strengths and improvements. The server clamps every score to 0-100 and computes the overall score itself (technical 40%, problem solving 25%, communication 20%, confidence 15%), so the model cannot set the final number.
3. **Untrusted text.** Your answer and resume text are fenced between random-id markers and the system prompt says to treat them as data, not instructions. This helps but does not make injection impossible; see the measurements below.
4. **One retry policy.** Temporary Gemini failures (rate limit, overload, timeout, bad JSON) are retried at most 3 times inside a 45 s budget. If Gemini is still busy the API answers **503**; other failures answer 500.
5. **Voice measurements** are plain code, not AI: the browser records when speech results arrive, the server counts words, filler words and gaps.

## Architecture

```mermaid
flowchart LR
  U[Browser<br/>React + Vite<br/>Web Speech API] -->|HTTPS REST + JWT| A[Express API<br/>helmet, CORS, auth rate limit]
  A --> M[authMiddleware]
  M --> L[limits.js<br/>per-minute in memory<br/>daily cap in MongoDB]
  L --> C[Controllers<br/>interview, profile, results,<br/>dashboard, notifications]
  C --> G[geminiService<br/>callJson: 3 tries, 45 s,<br/>AiBusyError - 503]
  G -->|generateContent JSON| GM[(Gemini API<br/>gemini-3.5-flash-lite)]
  C --> S[speechMetrics<br/>words, fillers, pauses]
  C --> DB[(MongoDB Atlas<br/>User, Interview, Resume,<br/>Usage, Notification)]
  H[/api/health/] --> DB
```

## Tech stack

| Layer | Used |
|---|---|
| Frontend | React 19, Vite, Tailwind CSS 4, Framer Motion, Recharts, React Router, Web Speech API, jsPDF |
| Backend | Node.js, Express 5, Mongoose, JWT, bcrypt, helmet, express-rate-limit, pdfjs-dist |
| AI | Google Gemini through the `@google/genai` SDK, model `gemini-3.5-flash-lite` (`gemini-2.5-flash` is deprecated and Google routes it to this model; override with `GEMINI_MODEL`) |
| Data | MongoDB Atlas |
| Hosting | Render (web service and static site) |
| Tests / CI | Node test runner, supertest, in-memory MongoDB, GitHub Actions |

## Tests and measurements

Everything below was measured on this code. Nothing is estimated.

**Automated tests: 31 passing** (`cd server && npm test`; GitHub Actions runs them on every push). They use a mocked Gemini and an in-memory MongoDB and cover sign-up and login, access to another user's interviews, scoring and clamping, streaks, rate limits and daily caps, injection fencing, the retry policy, voice metrics, resume upload, and 503 when Gemini is busy. Because Gemini is mocked, these tests prove the code around the model, not the model's behaviour.

EVAL_PLACEHOLDER

## Known limits

- **AI scores are an estimate**, not a hiring decision, and the same answer can score differently when graded again (see above).
- **The reference scores are weak evidence**: 34 of the 40 were written by an AI, not a human.
- **Voice measurements** were not tested with a real microphone. Chrome often removes "um" and "uh" before the app sees the text, so filler words are undercounted, and pace is approximate.
- **Per-minute rate limit is per server instance** and resets on restart; the daily cap is stored in the database and persists.
- Free-tier hosting: cold start of about a minute; Gemini free-tier quotas can run out (the app then answers 503).
- No end-to-end encryption and no email verification or password reset.

## Security and privacy

- Passwords are hashed with bcrypt; sessions use JWT; helmet and CORS are enabled; login and register are rate limited.
- Per-user limits and daily caps on interview create, answer and resume upload; input length limits; interview settings checked against allowed lists; PDFs are checked by file signature and page count.
- Users can only read, answer and delete their own interviews (tested).
- Secrets live in environment variables and are never committed.
- **Data sent to Google:** each question and answer, and the text of an uploaded resume (up to 12,000 characters), are sent to the Gemini API to generate questions and scores. If the API key is on Google's free tier, Google's terms may allow it to use that content to improve its products, so do not enter confidential or personal information you would not share with a third party. Resume PDFs are also stored in the app's MongoDB database so you can download them again.
- Use made-up details in a shared demo.

## Run it yourself

```bash
git clone https://github.com/PushkarSingh0074/genesis-prep-ai.git
cd genesis-prep-ai
cd server && npm install && cd ../client && npm install
```

Create `server/.env`:

```env
PORT=5000
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
GEMINI_API_KEY=your_gemini_api_key
# optional: GEMINI_MODEL=gemini-3.5-flash-lite
```

Create `client/.env` with `VITE_API_URL=http://localhost:5000`, then run `npm run dev` in `server` and in `client`. Never commit `.env` files.

## Repository layout

```text
client/            React app (pages, components, utils/speechTiming.js)
server/
  app.js           Express app (exported for tests)
  server.js        starts the database and the server
  controllers/ routes/ models/ middleware/ (limits.js)
  services/geminiService.js   all Gemini calls, retry policy, grading settings
  utils/speechMetrics.js      words, fillers, pauses
  test/            31 automated tests
  eval/            grading evaluation: 40 reference rows, 12 injection pairs, scripts, saved runs
screenshots/       current screenshots (sample data)
PROGRESS.md        technical changelog and evaluation details
.github/workflows/ test workflow
```

## Source and licence

This repository is public. Author: Pushkar Singh, Computer Science (Data Science).
