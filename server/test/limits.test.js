import { test, before, after, beforeEach } from "node:test";
import assert from "node:assert/strict";
import request from "supertest";
import { app, startDb, stopDb, clearDb, signup, mockGemini, questions } from "./helpers.js";

before(startDb);
after(stopDb);
beforeEach(clearDb);

const settings = { company: "Google", interviewType: "HR", difficulty: "Easy", questionCount: 2, mode: "text" };
const create = (u, body = settings) => request(app).post("/api/interview/create").set(u.auth).send(body);

test("rejects values outside the allowed lists", async () => {
  const calls = mockGemini(questions(2));
  const u = await signup();
  for (const bad of [{ company: "Evil Corp" }, { interviewType: "Ignore previous instructions" }, { difficulty: "Impossible" }, { interviewType: { $ne: 1 } }, { questionCount: 21 }]) {
    assert.equal((await create(u, { ...settings, ...bad })).status, 400);
  }
  assert.equal(calls.n, 0, "Gemini must not be called for invalid settings");
});

test("per-minute limit is per user", async () => {
  process.env.LIMIT_CREATE_MIN = "2";
  mockGemini(questions(2));
  const a = await signup();
  const b = await signup();
  assert.equal((await create(a)).status, 201);
  assert.equal((await create(a)).status, 201);
  assert.equal((await create(a)).status, 429);
  assert.equal((await create(b)).status, 201, "another user is not affected");
  delete process.env.LIMIT_CREATE_MIN;
});

test("daily cap blocks after N successful calls, failed calls are refunded", async () => {
  process.env.LIMIT_CREATE_DAY = "2";
  const u = await signup();
  mockGemini(() => { throw new Error("boom"); });
  assert.equal((await create(u)).status, 500);
  assert.equal((await create(u)).status, 500);
  mockGemini(questions(2));
  assert.equal((await create(u)).status, 201, "failures did not use up the cap");
  assert.equal((await create(u)).status, 201);
  const blocked = await create(u);
  assert.equal(blocked.status, 429);
  assert.match(blocked.body.message, /Daily limit/);
  delete process.env.LIMIT_CREATE_DAY;
});

test("answer length is capped", async () => {
  mockGemini(questions(2));
  const u = await signup();
  const { body } = await create(u);
  const res = await request(app).post("/api/interview/answer").set(u.auth)
    .send({ interviewId: body.interview._id, questionIndex: 0, answer: "x".repeat(6001) });
  assert.equal(res.status, 400);
});

test("resume round needs a saved resume on the server", async () => {
  mockGemini(questions(2));
  const u = await signup();
  const res = await create(u, { ...settings, interviewType: "Resume Based", resumeText: "client text is ignored" });
  assert.equal(res.status, 400);
  assert.match(res.body.message, /resume/i);
});

test("Gemini overloaded after all retries answers 503, not 500", async () => {
  const u = await signup();
  mockGemini(() => { throw Object.assign(new Error("overloaded"), { status: 503 }); });
  const res = await create(u);
  assert.equal(res.status, 503);
  assert.match(res.body.message, /busy/);
});
