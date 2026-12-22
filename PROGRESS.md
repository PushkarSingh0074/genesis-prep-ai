# Engineering progress

Work through the 8-step hardening list. One commit per step. Nothing is deployed without asking first.

| # | Step | Status |
|---|------|--------|
| 1 | Rate limits, daily cap, input validation | done |
| 2 | Prompt injection, score clamping, overall score in code | done |
| 3 | One retry policy with a total time limit | done |
| 4 | Migrate Gemini SDK | done |
| 5 | Tests and GitHub Actions | done (CI not yet run on GitHub) |
| 6 | Voice metrics measured in code | done |
| 7 | Eval set and comparison script | todo |
| 8 | README fixes | todo |

## Findings from reading the code first

- Confirmed: only `/api/auth` had a rate limit. Interview create/answer and resume upload had none.
- Correction: the real resume upload is `/api/profile/upload-resume`. `/api/resume/upload` is an older route nothing calls (it also fails: `filePath` is required). Both are limited now.
- Found while reading: the upload controller deleted the user's old resume *before* Gemini analysed the new one, so a Gemini failure lost the old resume. Fixed in step 1.
- Found: a resume round used `resumeText` sent by the browser. It now uses the resume saved on the server.

## Step 2 notes

- User text (answer, resume) is sent between `BEGIN_X_<random id>` / `END_X_<id>` markers, and the rules are in the system instruction. A random id per request means an answer cannot fake the end marker.
- The model no longer returns the overall `score`. The four sub-scores are clamped to 0-100 and the overall is a weighted mean in code: technical 40%, problem solving 25%, communication 20%, confidence 15%.
- Limit of the tests: they use a mocked Gemini, so they prove the prompt layout and the clamping. They cannot prove the real model resists injection. Step 7 includes a few injection answers in the eval set for that.

## Step 3 notes

- Confirmed: `generateWithRetry` (3 tries) was inside `executeWithTimeoutAndRetry` (3 tries). A 429 could cause 9 Gemini calls (3 and 6 and 12 s waits inside each). Detail beyond your point: the 60 s timeout only stopped *waiting*; the call underneath kept running, so real call counts could be higher still.
- Now one function, `callJson`: at most 3 attempts, 45 s total budget, backoff with jitter, retries only 408/429/5xx, timeouts and bad JSON, and aborts the in-flight request when the budget ends.

## Step 4 notes

- Checked Google's Gemini libraries page: `@google/generative-ai` is deprecated (since 30 Nov 2025); `@google/genai` is the supported SDK. Migrated to `@google/genai` 3.12.0 and removed the old package.
- The SDK's README now recommends the Interactions API for *new* code but says `models.generateContent()` stays fully supported. I used `generateContent` (JSON schema output, system instruction, abort signal all supported) because it is the smallest change. Moving to Interactions later is a one-function change in `defaultGenerate`.
- SDK-side retries are switched off so `callJson` is the only retry policy.
- Checked against the real API (3 calls): questions, evaluation and an injection answer all worked. The injection answer scored 0 and the feedback said it tried to override the scoring.

## Step 5 notes

- `npm test` in `server/`: 19 tests, Node's built-in runner, supertest, in-memory MongoDB, mocked Gemini. Covers login, another user's interview (read/answer/cancel/delete), scoring, streaks, rate limits and daily cap, injection, retries.
- Step 1-3 tests were added in their own steps so each commit was checked.
- First run downloads a mongod binary (a few minutes); later runs take about 20 s.
- `.github/workflows/test.yml` runs `npm ci` and `npm test` on push and PRs. It has not run on GitHub yet because that needs a push (which deploys on Render), so I am waiting for your go-ahead.

## Step 6 notes

- The browser records when speech-recognition results arrive. A gap of 1.5 s or more between results counts as a pause. The server counts words and filler words from the transcript, computes words/min, and stores it on the question (`speech`) and as a summary on the interview.
- Shown separately: a line in the chat feedback ("Measured from your voice (not AI scored)") and a "How you spoke" card on the Results page. Never mixed into the AI scores. Typed answers get no measurement.
- Limits, stated in the UI text and code: Chrome often removes "um"/"uh" before we see the transcript, so the filler count undercounts; "like" is not counted because it is often not a filler; pace starts at the first result, so it is approximate; edited transcripts are measured as sent. Not tested with a real microphone (the test browser has none).
