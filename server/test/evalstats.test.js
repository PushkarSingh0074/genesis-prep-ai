import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "fs";
import { parseCsv, agreement, stability, spearman } from "../eval/stats.js";

test("the eval set has 40 pairs and an empty human_score column", () => {
  const rows = parseCsv(fs.readFileSync(new URL("../eval/qa_pairs.csv", import.meta.url), "utf8"));
  assert.equal(rows.length, 40);
  assert.ok(rows.every((r) => r.human_score === "" && r.question && r.answer));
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
