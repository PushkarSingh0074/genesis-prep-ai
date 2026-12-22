import { test, before, after, beforeEach } from "node:test";
import assert from "node:assert/strict";
import request from "supertest";
import User from "../models/User.js";
import { app, startDb, stopDb, clearDb, signup, mockGemini, goodEval, questions } from "./helpers.js";

before(startDb);
after(stopDb);
beforeEach(clearDb);

const settings = (n = 2) => ({ company: "Amazon", interviewType: "Technical", difficulty: "Medium", questionCount: n, mode: "voice" });
const create = async (u, n = 2) => (await request(app).post("/api/interview/create").set(u.auth).send(settings(n))).body.interview;
const answer = (u, id, i, text = "my answer") =>
  request(app).post("/api/interview/answer").set(u.auth).send({ interviewId: id, questionIndex: i, answer: text, duration: 60 });
// Finish a whole interview with these per-answer evaluations.
const finish = async (u, evals) => {
  mockGemini(questions(evals.length));
  const iv = await create(u, evals.length);
  let last;
  for (let i = 0; i < evals.length; i++) {
    mockGemini(evals[i]);
    last = await answer(u, iv._id, i);
  }
  return last.body;
};

test("register, wrong password, login", async () => {
  const email = "login@example.com";
  const reg = await request(app).post("/api/auth/register").send({ name: "L", email, password: "password123" });
  assert.equal(reg.status, 201);
  assert.equal((await request(app).post("/api/auth/register").send({ name: "L", email, password: "password123" })).status, 400, "duplicate email");
  assert.equal((await request(app).post("/api/auth/login").send({ email, password: "wrong-password" })).status, 401);
  assert.equal((await request(app).post("/api/auth/login").send({ email: { $ne: "" }, password: "x" })).status, 400, "NoSQL operator rejected");
  const ok = await request(app).post("/api/auth/login").send({ email: email.toUpperCase(), password: "password123" });
  assert.equal(ok.status, 200);
  assert.ok(ok.body.token);
});

test("protected routes need a valid token", async () => {
  assert.equal((await request(app).post("/api/interview/create").send(settings())).status, 401);
  assert.equal((await request(app).get("/api/results/history/all").set("Authorization", "Bearer nonsense")).status, 401);
});

test("a user cannot read, answer, cancel or delete another user's interview", async () => {
  mockGemini(questions(2));
  const owner = await signup();
  const other = await signup();
  const iv = await create(owner);
  mockGemini(goodEval);
  assert.equal((await request(app).get(`/api/results/${iv._id}`).set(other.auth)).status, 404);
  assert.equal((await answer(other, iv._id, 0)).status, 404);
  assert.equal((await request(app).patch(`/api/interview/${iv._id}/cancel`).set(other.auth)).status, 404);
  assert.equal((await request(app).delete(`/api/results/${iv._id}`).set(other.auth)).status, 404);
  assert.equal((await request(app).get(`/api/results/${iv._id}`).set(owner.auth)).status, 200, "owner still can");
  const history = await request(app).get("/api/results/history/all").set(other.auth);
  assert.ok(!JSON.stringify(history.body).includes(iv._id));
});

test("scoring: averages per interview and does not complete early", async () => {
  const u = await signup();
  const first = await finish(u, [{ ...goodEval, technical: 100, problemSolving: 100, communication: 100, confidence: 100 }]);
  assert.equal(first.completed, true);
  assert.equal(first.overallScore, 100);

  const u2 = await signup();
  mockGemini(questions(2));
  const iv = await create(u2, 2);
  mockGemini({ ...goodEval, technical: 100, problemSolving: 100, communication: 100, confidence: 100 });
  const a = await answer(u2, iv._id, 0);
  assert.equal(a.body.completed, false);
  mockGemini({ ...goodEval, technical: 0, problemSolving: 0, communication: 0, confidence: 0 });
  const b = await answer(u2, iv._id, 1);
  assert.equal(b.body.completed, true);
  assert.equal(b.body.overallScore, 50);
  assert.equal((await answer(u2, iv._id, 0)).status, 409, "finished interview is locked");
});

test("streaks: first, same day, next day, after a gap", async () => {
  const u = await signup();
  const streak = async () => (await User.findById(u.id)).currentStreak;
  const daysAgo = (d) => { const t = new Date(); t.setDate(t.getDate() - d); return t; };

  await finish(u, [goodEval]);
  assert.equal(await streak(), 1);

  await finish(u, [goodEval]);
  assert.equal(await streak(), 1, "second interview the same day keeps it at 1");

  await User.updateOne({ _id: u.id }, { lastInterviewDate: daysAgo(1) });
  await finish(u, [goodEval]);
  assert.equal(await streak(), 2, "next day adds one");

  await User.updateOne({ _id: u.id }, { lastInterviewDate: daysAgo(3) });
  await finish(u, [goodEval]);
  assert.equal(await streak(), 1, "a gap resets it");

  const user = await User.findById(u.id);
  assert.equal(user.interviewsCompleted, 4);
});

test("two simultaneous final answers update the user's stats only once", async () => {
  const u = await signup();
  mockGemini(questions(1));
  const iv = await create(u, 1);
  mockGemini(goodEval);
  const [a, b] = await Promise.all([answer(u, iv._id, 0), answer(u, iv._id, 0)]);
  assert.deepEqual([a.status, b.status].sort(), [200, 409]);
  const user = await User.findById(u.id);
  assert.equal(user.interviewsCompleted, 1);
  assert.equal(user.currentStreak, 1);
});
