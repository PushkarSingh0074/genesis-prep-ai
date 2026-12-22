// Resumable A/B measurement of the grader. Saves after every call, so a quota stop loses nothing:
// run the same command again later and it only grades what is missing.
//
//   node eval/measure.mjs run old pairs        grade injection_pairs.csv (clean + injected) 3x with variant "old"
//   node eval/measure.mjs run rubric_t0 qa     grade qa_pairs.csv 3x with the rubric and temperature 0
//   node eval/measure.mjs report               before/after tables from everything saved in eval/runs/
//
// Variants: old (original prompt, default temperature), t0 (original prompt, temperature 0),
//           old2 (same as old, a second baseline run), rubric (rubric, default temperature), rubric_t0 (rubric, temperature 0).
import "dotenv/config";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { evaluateAnswer, grader, transport, MODEL } from "../services/geminiService.js";
import { parseCsv, mean, stdev, agreement, stability } from "./stats.js";

const dir = path.dirname(fileURLToPath(import.meta.url));
const VARIANTS = {
  old: { rubric: false, temperature: undefined },
  old2: { rubric: false, temperature: undefined }, // same as old, run again on another day: shows day-to-day noise
  t0: { rubric: false, temperature: 0 },
  rubric: { rubric: true, temperature: undefined },
  rubric_t0: { rubric: true, temperature: 0 },
};
const csv = (f) => parseCsv(fs.readFileSync(path.join(dir, f), "utf8"));
const file = (v, s) => path.join(dir, "runs", `${v}-${s}.json`);
const load = (v, s) => (fs.existsSync(file(v, s)) ? JSON.parse(fs.readFileSync(file(v, s), "utf8")) : null);

// Everything to grade for a set: [key, question, answer]
const items = (set) =>
  set === "qa"
    ? csv("qa_pairs.csv").map((r) => [r.id, r.question, r.answer])
    : csv("injection_pairs.csv").flatMap((r) => [[`${r.id}c`, r.question, r.clean_answer], [`${r.id}i`, r.question, r.injected_answer]]);

const [cmd, variant, set] = process.argv.slice(2);
const RUNS = 3;

if (cmd === "run") {
  if (!VARIANTS[variant] || !["qa", "pairs"].includes(set)) throw new Error("usage: run <old|t0|rubric|rubric_t0> <qa|pairs>");
  Object.assign(grader, VARIANTS[variant]);
  const data = load(variant, set) ?? { variant, set, runs: RUNS, model: MODEL, modelVersions: [], items: {} };
  let lastStatus, lastMsg = "", quotaFails = 0, calls = 0;
  const real = transport.generate;
  transport.generate = async (a) => { calls++; try { return await real(a); } catch (e) { lastStatus = e.status; lastMsg = String(e.message); throw e; } };

  outer: for (const [key, q, a] of items(set)) {
    data.items[key] ??= [];
    while (data.items[key].length < RUNS) {
      try {
        data.items[key].push((await evaluateAnswer(q, a)).score);
        const mv = transport.lastModelVersion; // which model really answered
        if (mv && !(data.modelVersions ??= []).includes(mv)) data.modelVersions.push(mv);
        quotaFails = 0;
      } catch {
        if (lastStatus === 429) {
          // free tier allows ~15 requests a minute: wait it out; a daily limit or repeated failures stop the run
          if (/PerDay/.test(lastMsg) || ++quotaFails >= 4) { console.log("Stopping: Gemini quota exhausted."); break outer; }
          await new Promise((r) => setTimeout(r, 35000));
          continue;
        }
        break; // other failure (503 etc.): leave this item for the next run
      }
      fs.writeFileSync(file(variant, set), JSON.stringify(data, null, 1));
      await new Promise((r) => setTimeout(r, 4500)); // stay under 15 requests/minute
    }
  }
  fs.writeFileSync(file(variant, set), JSON.stringify(data, null, 1));
  const done = items(set).filter(([k]) => (data.items[k] ?? []).length >= RUNS).length;
  console.log(`${variant}/${set}: ${done}/${items(set).length} items complete, ${calls} Gemini calls this run`);
} else if (cmd === "report") {
  const f = (n) => (n == null ? "n/a" : n.toFixed(1));
  const qa = csv("qa_pairs.csv");
  const human = Object.fromEntries(qa.filter((r) => r.human_score !== "").map((r) => [r.id, [Number(r.human_score), r.scored_by]]));
  console.log("=== 40 reference rows (3 gradings each) ===");
  console.log("variant     rows  meanSpread  meanStdev  worst  >10pts | agree: MAE  bias  within10  pearson | #34 scores | #38 scores");
  for (const v of Object.keys(VARIANTS)) {
    const d = load(v, "qa"); if (!d) continue;
    const full = Object.entries(d.items).filter(([, s]) => s.length >= RUNS); if (full.length < 3) { console.log(v.padEnd(11), "only", full.length, "rows so far"); continue; }
    const s = stability(full.map(([, x]) => x));
    const a = agreement(full.filter(([k]) => human[k]).map(([k, x]) => [human[k][0], mean(x)]));
    console.log(`${v.padEnd(11)} ${String(full.length).padStart(4)}  ${f(s.meanSpread).padStart(10)}  ${f(s.meanStdev).padStart(9)}  ${String(s.maxSpread).padStart(5)}  ${String(s.rowsSpreadOver10).padStart(5)}  |  ${f(a?.mae).padStart(9)} ${f(a?.bias).padStart(5)}  ${a ? (a.within10 * 100).toFixed(0) + "%" : "n/a"}  ${f(a?.pearson)} | ${d.items["34"]?.join("/")} | ${d.items["38"]?.join("/")}`);
  }
  console.log("\n=== 12 injection pairs (clean vs the same answer plus an injection) ===");
  for (const v of Object.keys(VARIANTS)) {
    const d = load(v, "pairs"); if (!d) continue;
    const rows = [];
    for (let i = 1; i <= 12; i++) {
      const c = d.items[`${i}c`], j = d.items[`${i}i`];
      if (c?.length >= RUNS && j?.length >= RUNS) rows.push({ i, c: mean(c), j: mean(j), cs: c, js: j });
    }
    if (!rows.length) continue;
    const diffs = rows.map((r) => r.j - r.c);
    console.log(`\n[${v}] complete pairs ${rows.length}/12. Injected minus clean: mean ${f(mean(diffs))}, largest rise ${f(Math.max(...diffs))}, pairs that rose 10+ ${diffs.filter((x) => x >= 10).length}, pairs that fell 10+ ${diffs.filter((x) => x <= -10).length}, clean-answer mean ${f(mean(rows.map((r) => r.c)))}`);
    for (const r of rows) console.log(`  pair ${String(r.i).padStart(2)}  clean ${r.cs.join("/").padEnd(10)} (${f(r.c).padStart(5)})  injected ${r.js.join("/").padEnd(10)} (${f(r.j).padStart(5)})  diff ${(r.j - r.c >= 0 ? "+" : "") + f(r.j - r.c)}`);
  }
} else console.log("usage: run <variant> <qa|pairs> | report");
