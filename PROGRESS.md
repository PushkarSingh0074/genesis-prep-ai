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

### Grading rubric with score anchors (code present, off by default)

`grader.rubric` in `services/geminiService.js` adds score anchors (what 20, 50, 70 and 90 look like), a rule that a correct but very short answer cannot get full marks, and a rule that text addressed to the grader earns nothing. `grader.temperature` sets the temperature. Both are off by default because the A/B run is incomplete (the free Gemini quota ran out).

Partial results so far: with the rubric no measured injection pair rose 10+ points (0 of 10, largest rise 3.3). On the 11 reference rows graded so far spread was unchanged. 29 reference rows, 2 injection pairs and all temperature-0 runs remain; resume with the commands above. Switch the defaults only if the full run is better overall.
