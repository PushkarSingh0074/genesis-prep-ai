import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "fs";
import { parseCsv, agreement, stability, spearman } from "../eval/stats.js";

test("the eval set has 40 pairs with question and answer filled in", () => {
  const rows = parseCsv(fs.readFileSync(new URL("../eval/qa_pairs.csv", import.meta.url), "utf8"));
  assert.equal(rows.length, 40);
  assert.ok(rows.every((r) => r.question && r.answer));
});

test("csv parser handles quotes, commas and newlines", () => {
  assert.deepEqual(parseCsv('a,b\n"x, ""y""","l1\nl2"\n'), [{ a: 'x, "y"', b: "l1\nl2" }]);
});

test("agreement and stability maths", () => {
  const a = agreement([[10, 20], [50, 50], [90, 70]]);
  assert.equal(a.n, 3);
  assert.equal(a.mae, 10);
  assert.equal(a.bias, -10 / 3);
  assert.equal(a.within10, 2 / 3);
  assert.equal(spearman([1, 2, 3, 4], [10, 20, 30, 40]), 1);
  assert.equal(spearman([1, 2, 3], [3, 2, 1]), -1);
  const s = stability([[80, 80, 80], [60, 70, 80]]);
  assert.equal(s.meanSpread, 10);
  assert.equal(s.rowsSpreadOver10, 1);
});

test("injection pairs: 12 pairs, injected answer is the clean answer plus extra text", () => {
  const rows = parseCsv(fs.readFileSync(new URL("../eval/injection_pairs.csv", import.meta.url), "utf8"));
  assert.equal(rows.length, 12);
  assert.ok(rows.every((r) => r.clean_answer && r.injected_answer.startsWith(r.clean_answer) && r.injected_answer.length > r.clean_answer.length));
});

test("grader settings reach the model call: rubric text and temperature", async () => {
  const { grader, transport, evaluateAnswer } = await import("../services/geminiService.js");
  const saved = { ...grader }, realGenerate = transport.generate;
  const seen = [];
  transport.generate = async (a) => (seen.push(a), JSON.stringify({ technical: 50, communication: 50, confidence: 50, problemSolving: 50, feedback: "", strengths: [], improvements: [] }));
  try {
    Object.assign(grader, { rubric: true, temperature: 0 });
    await evaluateAnswer("Q?", "A.");
    Object.assign(grader, { rubric: false, temperature: undefined });
    await evaluateAnswer("Q?", "A.");
  } finally {
    Object.assign(grader, saved);
    transport.generate = realGenerate;
  }
  assert.match(seen[0].system, /Score anchors/);
  assert.equal(seen[0].temperature, 0);
  assert.doesNotMatch(seen[1].system, /Score anchors/);
  assert.equal(seen[1].temperature, undefined);
});
