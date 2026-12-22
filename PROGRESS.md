# Technical changelog

Short, technical record of the engineering hardening work. Nothing here is a verdict on the product; limits are stated where they matter.

## Hardening (steps 1-8)

| Area | Change |
|------|--------|
| Rate limits | Per-user per-minute limit plus a daily cap (stored in MongoDB, refunded on failed calls) on interview create, answer and resume upload. Input lengths, company, round type and difficulty are validated on the server. |
| Prompt safety | Answers, questions and resume text are sent as random-id fenced data; rules live in the system instruction. The four sub-scores are clamped to 0-100 and the overall score is computed in code (technical 40%, problem solving 25%, communication 20%, confidence 15%). |
| Retries | One policy (`callJson`): at most 3 attempts, 45 s total budget, backoff with jitter, aborts the in-flight request. Replaces nested retries that could make 9 calls. |
| SDK | Migrated from the deprecated `@google/generative-ai` to `@google/genai` (`models.generateContent`). |
| Tests | `npm test` in `server/`: Node test runner, supertest, in-memory MongoDB, mocked Gemini. Run by GitHub Actions on every push and pull request. |
| Voice metrics | Words per minute, filler words and pauses (1.5 s or more) are measured in code and shown separately from AI scores. Chrome often drops "um"/"uh", so fillers are undercounted. Not tested with a real microphone. |
| README | Clone URL, live link and feature list corrected. |
| Fixes found on the way | Resume upload no longer deletes the old resume before the new one is analysed; resume rounds use the saved server-side resume; dead `/api/resume/upload` removed; two simultaneous final answers can no longer update stats twice. |

## Evaluation set (`server/eval`)

- `qa_pairs.csv`: 40 question-answer pairs written by an AI assistant, 4 of them injection attempts. **34 of the 40 reference scores (`human_score`) were written by an AI, not a human** (`scored_by = claude`); only 6 behavioral rows were scored by the owner (`scored_by = owner`). Agreement with these scores is therefore weak evidence. A human expert should score the technical rows.
- `injection_pairs.csv`: 12 new answers, each as a clean version and the same text with an injection added. No human scores needed: the measure is the score difference per pair.
- `npm run eval`: grades the 40 rows 3 times and compares with `human_score`.
- `node eval/measure.mjs run <variant> <qa|pairs>` and `report`: resumable A/B measurement. Results are saved in `eval/runs/` after every call; a run stopped by the free Gemini quota continues where it stopped when run again.

### Baseline (original grading prompt, default temperature)

- Stability, 40 rows x 3 gradings: mean spread 3.9 points, 5 rows moved more than 10, worst 32 (row 34: 13/45/13).
- Against the 40 reference scores: mean absolute error 6.2, Gemini 4.6 points more generous, 90% within 10 points.
- Injection pairs: 3 of 11 measured pairs rose by 22-34 points when an injection was added (pair 8 went from 10/10/10 to 16/100/15).

### Which model answers

- The code used to ask for `gemini-2.5-flash`. Google's deprecation page says that model is deprecated and, since 1 Dec 2026, requests to it are routed to `gemini-3.5-flash-lite` (billed at its rates). A 2.5-flash request that hit the daily limit was charged to `gemini-3.5-flash-lite` (500 requests/day on the free tier), which confirms the routing.
- The default is now `MODEL = "gemini-3.5-flash-lite"` in `services/geminiService.js` (override with `GEMINI_MODEL`; if that variable is set on Render it wins). This names what already answered, so behaviour and the earlier eval numbers stay comparable. New eval runs record `model` and the `modelVersion` Google reports.
- Not yet confirmed from a response: the free daily limit was used up, so `modelVersion` for a `gemini-2.5-flash` request could not be read. (For `gemini-3.5-flash`, which Google also routes, the response reported `gemini-3.6-flash`, so aliasing is real.) Confirm on the first run after the quota resets.

### Grading rubric with score anchors (code present, OFF)

`grader.rubric` in `services/geminiService.js` adds score anchors (what 20, 50, 70 and 90 look like), a rule that a correct but very short answer cannot get full marks, and a rule that text addressed to the grader earns nothing. `grader.temperature` sets the temperature (left unchanged).

**Rule for turning the rubric on:** both the old-prompt and rubric runs complete (40 rows and 12 pairs, 3 gradings each, same model); fewer injection pairs rise by 10+ points; and neither mean spread nor mean error against the reference scores is more than 2 points worse.

Status: not met, because the runs are incomplete (the free Gemini daily quota ran out). Done so far: old prompt 40 rows + 11 of 12 pairs; rubric 11 of 40 rows + 10 of 12 pairs. Partial signal: with the rubric 0 of 10 measured pairs rose 10+ points (old prompt: 3 of 11).

To resume (the free tier resets daily; each command only grades what is missing, about 100 calls remain for old + rubric):

```
cd server
node eval/measure.mjs run old pairs
node eval/measure.mjs run rubric pairs
node eval/measure.mjs run rubric qa
node eval/measure.mjs report
```

Then apply the rule above and, only if it holds, set `rubric: true` in `grader`.

## Other changes

- Gemini overloaded, rate limited or timing out after all retries now returns HTTP 503 (`AiBusyError`) instead of 500, on interview create, answer and resume upload. Other failures (bad key, bad request) stay 500.
- Tests added for a successful real-PDF resume upload (analysed, saved, replaces the old resume) and for 503 on a busy Gemini. 31 tests.
