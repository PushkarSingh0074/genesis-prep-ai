import { test } from "node:test";
import assert from "node:assert/strict";
import { transport, callJson } from "../services/geminiService.js";

const err = (status) => Object.assign(new Error(`http ${status}`), { status });
const run = (generate, opts) => {
  const calls = { n: 0 };
  transport.generate = async (a) => { calls.n++; return generate(calls.n, a); };
  return { calls, p: callJson({ prompt: "x" }, opts) };
};

test("a persistent 429 makes at most 3 calls, not 9", async () => {
  const { calls, p } = run(() => { throw err(429); });
  await assert.rejects(p, /try again/);
  assert.equal(calls.n, 3);
});

test("a temporary error then success returns the result", async () => {
  const { calls, p } = run((n) => { if (n === 1) throw err(503); return '{"ok":true}'; });
  assert.deepEqual(await p, { ok: true });
  assert.equal(calls.n, 2);
});

test("a non-temporary error (400) is not retried", async () => {
  const { calls, p } = run(() => { throw err(400); });
  await assert.rejects(p);
  assert.equal(calls.n, 1);
});

test("bad JSON is retried", async () => {
  const { calls, p } = run((n) => (n === 1 ? "not json" : '{"a":1}'));
  assert.deepEqual(await p, { a: 1 });
  assert.equal(calls.n, 2);
});

test("a hung call is cut off by the total time limit", async () => {
  const { calls, p } = run((_n, { signal }) => new Promise((_, rej) => signal.addEventListener("abort", () => rej(new Error("aborted")))), { totalMs: 200 });
  const t = Date.now();
  await assert.rejects(p);
  assert.ok(Date.now() - t < 1500, "gave up within the budget");
  assert.equal(calls.n, 1, "no attempts after the budget is spent");
});
