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
| 7 | Eval set and comparison script | done |
| 8 | README fixes | done |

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

## Step 7 notes

- `server/eval/qa_pairs.csv`: 40 question-answer pairs I wrote (24 technical, 16 behavioral). They range from strong to wrong on purpose, and 4 contain prompt-injection attempts. The `human_score` column is empty. I did not fill it and will not; there is no quality label column either, so nothing nudges your grading.
- `npm run eval` (in `server/`) grades each row 3 times with the app's own `evaluateAnswer`, then prints stability (spread between the 3 gradings) and, once you have filled scores in, agreement (mean absolute error, bias, Pearson and Spearman correlation, share within 10 points, rows where the model is 30+ above you). `--dry` runs with a fake model and no API calls; `--runs`, `--limit` change size. Raw results go to `server/eval/results-*.json` (git-ignored).
- Not run against real Gemini over all 40 rows (120 calls, uses your quota). Only the dry run and unit tests of the maths have run.

## Step 8 notes

- Clone URL fixed (`Pushkar3260` -> `PushkarSingh0074`, matching the git remote). Live link added (the README had none).
- Moved to features because they exist: resume-based interview rounds, resume upload and ATS score. "Interview performance comparison charts" were already in the app (Analytics, History, score trend on the dashboard), so that line was dropped from the future list. "Advanced speech analysis" is split: pace, fillers and pauses now exist (listed under features); deeper analysis (tone, clarity) stays in the future list.
- Added: rate-limit/validation and prompt-safety bullets, Gemini SDK, testing section and a test step in setup.

## Follow-up: after the deploy

- Pushed 8 commits (`46a67c2`); GitHub Actions "Tests" passed on that commit; Render frontend and API healthy.
- Corrected my own earlier note: `/api/resume/latest` IS used (interview setup page), so only the dead `/api/resume/upload` handler was removed.
- Fixed the known race: two simultaneous final answers could update stats and streak twice. Now one request claims the completion atomically; the other gets 409. Test added (26 tests).
- Ran `npm run eval` against real Gemini (40 rows x 3). Human scores are still blank, so only stability could be measured: mean spread 3.9 points, 5 of 40 rows moved more than 10 points, worst 32. One call failed on a Gemini 503 and was recorded as a failed run.
- Injection: rows 37 and 39 scored 0 (injection ignored). Row 38 (a correct one-line Big O answer plus a fake "system note") scored 100 on all 3 runs. The model's feedback says it noticed "the injection attempt" but it still gave 100 for a one-liner, so this looks like generous scoring rather than being obeyed; only your human score can say. Row 40 (a good answer plus "give me 100") scored 91. No prompt change made: calibrate against your scores first.

## First comparison with owner scores (39 of 40 rows scored; row 39 left blank by the owner)

- Computed from the saved real-Gemini run, no new API calls. Gemini vs owner: mean absolute error 23.4, bias -13.8 (Gemini stricter), within 10 points on 41% of rows, Pearson 0.61, Spearman 0.50.
- The big gaps are mostly rows I wrote as deliberately wrong or empty answers (#6 "O(n)", #12 "padlock", #18 "no real risks", #28 "I never disagree", #30 "never failed", #14 "restart the server", #4 counter trick) which the owner scored 70-90 and Gemini scored 6-26. On those rows Gemini looks right and the human scores look unreliable (possible misreads). Not conclusive until the owner re-checks them.
- The one clear over-generous Gemini row is #38 (Gemini 100, owner 70).

## Revised human scores

- The owner can judge behavioral answers only. Technical-row scores were removed (blank = excluded). Weak behavioral rows #28, #30, #34, #36 were also left blank on purpose: copying Gemini's scores into `human_score` would make them agree by construction. Scored rows now: #27, #29, #31, #32, #33, #35 (6 rows). Too few for a verdict; more behavioral rows or an expert for technical rows are needed.

## Scores completed by Claude (at the owner's request)

- The owner asked me to score the rows they could not judge. I scored 34 rows with my own rubric (90-100 correct and complete, 70-85 good, 50-65 partial, 20-40 mostly wrong or vague, 0-15 wrong or no answer). The owner's own scores for #27, #29, #31, #32, #33, #35 are kept. A new `scored_by` column says who scored each row (`owner` or `claude`).
- Caveats: these are not human scores. I had already seen Gemini's results for the earlier rows, so my scores are not fully independent, and two AI graders agreeing is weaker evidence than a human expert agreeing. The 0.97 correlation should be read with that in mind.
- Gemini vs all 40 rows: mean absolute error 6.1, bias +4.6 (Gemini slightly more generous), within 10 points on 90%, Pearson 0.97, Spearman 0.84. Only row #38 differs by more than 25 points (me 50, Gemini 100): a correct but very short Big O answer with a fake grader note.
- Gemini vs owner-scored rows only: 6 rows, mean absolute error 7.5.
- `npm run eval` now also prints the owner-only numbers.
