// Grades eval/qa_pairs.csv with the same code the app uses (evaluateAnswer), several times each,
// then compares with the human_score column and measures how much repeated gradings differ.
//
//   npm run eval                 3 gradings of every row (uses your GEMINI_API_KEY, 120 calls for 40 rows)
//   npm run eval -- --runs 5 --limit 10
//   npm run eval -- --dry        no API calls: fake model, to check the script works
//
// Fill in human_score (0-100) in qa_pairs.csv yourself first. Rows left blank are still graded for
// stability but are left out of the agreement numbers. Nothing here ever writes to the CSV.
import "dotenv/config";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { evaluateAnswer, transport } from "../services/geminiService.js";
import { parseCsv, mean, agreement, stability } from "./stats.js";

const args = process.argv.slice(2);
const opt = (name, def) => (args.includes(`--${name}`) ? Number(args[args.indexOf(`--${name}`) + 1]) : def);
const runsPerRow = opt("runs", 3);
const limit = opt("limit", Infinity);
const dry = args.includes("--dry");
const dir = path.dirname(fileURLToPath(import.meta.url));

if (dry) {
  let seed = 7;
  transport.generate = async () => {
    seed = (seed * 9301 + 49297) % 233280;
    const v = 50 + Math.round((seed / 233280) * 20);
    return JSON.stringify({ technical: v, communication: v, confidence: v, problemSolving: v, feedback: "dry run", strengths: [], improvements: [] });
  };
}

const rows = parseCsv(fs.readFileSync(path.join(dir, "qa_pairs.csv"), "utf8")).slice(0, limit);
const human = (r) => {
  const v = r.human_score.trim();
  return v !== "" && Number.isFinite(Number(v)) && Number(v) >= 0 && Number(v) <= 100 ? Number(v) : null;
};
console.log(`${rows.length} rows x ${runsPerRow} gradings${dry ? " (dry run, fake model)" : ""}. Human scores filled in: ${rows.filter((r) => human(r) !== null).length}`);

const results = [];
for (const r of rows) {
  const scores = [];
  for (let i = 0; i < runsPerRow; i++) {
    try {
      scores.push((await evaluateAnswer(r.question, r.answer)).score);
    } catch (e) {
      console.error(`row ${r.id} run ${i + 1} failed: ${e.message}`);
    }
    if (!dry) await new Promise((x) => setTimeout(x, 600)); // stay under free-tier request limits
  }
  results.push({ id: r.id, category: r.category, human: human(r), by: r.scored_by, scores });
  console.log(`#${String(r.id).padStart(2)} human ${String(results.at(-1).human ?? "-").padStart(3)}  model ${scores.join(", ") || "failed"}`);
}

const graded = results.filter((r) => r.scores.length);
const modelMean = (r) => mean(r.scores);
const fmt = (n) => (n === null || n === undefined ? "n/a" : n.toFixed(2));

console.log("\n--- Stability: same answer graded repeatedly ---");
const multi = graded.filter((r) => r.scores.length > 1);
if (multi.length) {
  const s = stability(multi.map((r) => r.scores));
  console.log(`rows ${s.rows}, mean spread (max-min) ${fmt(s.meanSpread)}, worst spread ${s.maxSpread}, mean stdev ${fmt(s.meanStdev)}, rows moving more than 10 points: ${s.rowsSpreadOver10}`);
}

console.log("\n--- Agreement with your scores ---");
const pairs = graded.filter((r) => r.human !== null).map((r) => [r.human, modelMean(r)]);
const a = agreement(pairs);
if (!a) console.log("No human_score values filled in yet. Fill in the column in qa_pairs.csv and run again.");
else {
  console.log(`rows ${a.n}, mean absolute error ${fmt(a.mae)} points, bias ${fmt(a.bias)} (positive = model more generous), within 10 points ${(a.within10 * 100).toFixed(0)}%`);
  console.log(`correlation: Pearson ${fmt(a.pearson)}, Spearman ${fmt(a.spearman)}`);
  const generous = graded.filter((r) => r.human !== null && modelMean(r) - r.human >= 30);
  if (generous.length) console.log(`rows where the model is 30+ points above you (check for injection or leniency): ${generous.map((r) => "#" + r.id).join(", ")}`);
}

const ownerPairs = graded.filter((r) => r.human !== null && r.by === "owner").map((r) => [r.human, modelMean(r)]);
const o = ownerPairs.length < pairs.length ? agreement(ownerPairs) : null;
if (o) console.log(`only rows scored by the owner (scored_by = owner): rows ${o.n}, mean absolute error ${fmt(o.mae)}, bias ${fmt(o.bias)}, within 10 points ${(o.within10 * 100).toFixed(0)}%`);

const out = path.join(dir, `results-${new Date().toISOString().replace(/[:.]/g, "-")}.json`);
if (!dry) fs.writeFileSync(out, JSON.stringify({ runsPerRow, results }, null, 1));
console.log(dry ? "" : `\nRaw results saved to ${path.relative(process.cwd(), out)}`);
