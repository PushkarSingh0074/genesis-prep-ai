import { test, before, after, beforeEach } from "node:test";
import assert from "node:assert/strict";
import request from "supertest";
import { computeSpeechMetrics } from "../utils/speechMetrics.js";
import { app, startDb, stopDb, clearDb, signup, mockGemini, goodEval, questions } from "./helpers.js";

before(startDb);
after(stopDb);
beforeEach(clearDb);

const text = "So basically I would use a hash map, you know, to store values and um check each complement actually in one pass over the array";

test("words per minute, fillers and pauses are counted in code", () => {
  const m = computeSpeechMetrics(text, { speakingMs: 12000, pauses: [1600, 400, 3000] });
  assert.equal(m.words, 25);
  assert.equal(m.wpm, 125); // 25 words / 12 s
  assert.deepEqual(m.fillers, { um: 1, "you know": 1, basically: 1, actually: 1 });
  assert.equal(m.fillerCount, 4);
  assert.equal(m.pauseCount, 2, "the 400 ms gap is not a pause");
  assert.equal(m.longestPauseSec, 3);
  assert.equal(m.totalPauseSec, 4.6);
});

test("no timing means no measurement; short answers give no wpm; bad timing is clamped", () => {
  assert.equal(computeSpeechMetrics(text, undefined), null);
  assert.equal(computeSpeechMetrics("yes it is", { speakingMs: 2000, pauses: [] }).wpm, null);
  const m = computeSpeechMetrics(text, { speakingMs: -5, pauses: ["x", NaN, 1e12] });
  assert.equal(m.wpm, null);
  assert.equal(m.pauseCount, 1);
  assert.equal("I like Python".match(/like/) && computeSpeechMetrics("I like Python", { speakingMs: 9000 }).fillerCount, 0, "'like' is not counted");
});

test("voice answers store measurements apart from AI scores; text answers do not", async () => {
  const u = await signup();
  const run = async (mode, speech) => {
    mockGemini(questions(1));
    const { body } = await request(app).post("/api/interview/create").set(u.auth)
      .send({ company: "Google", interviewType: "HR", difficulty: "Easy", questionCount: 1, mode });
    mockGemini(goodEval);
    return request(app).post("/api/interview/answer").set(u.auth).send({ interviewId: body.interview._id, questionIndex: 0, answer: text, speech });
  };
  const voice = await run("voice", { speakingMs: 12000, pauses: [2000] });
  assert.equal(voice.body.speech.wpm, 125);
  assert.equal(voice.body.result.score, 74, "AI score unaffected by speech");
  const typed = await run("text", { speakingMs: 12000, pauses: [2000] });
  assert.equal(typed.body.speech, null);
});
