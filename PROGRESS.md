# Engineering progress

Work through the 8-step hardening list. One commit per step. Nothing is deployed without asking first.

| # | Step | Status |
|---|------|--------|
| 1 | Rate limits, daily cap, input validation | done |
| 2 | Prompt injection, score clamping, overall score in code | done |
| 3 | One retry policy with a total time limit | done |
| 4 | Migrate Gemini SDK | todo |
| 5 | Tests and GitHub Actions | todo |
| 6 | Voice metrics measured in code | todo |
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
