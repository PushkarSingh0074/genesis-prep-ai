import { MongoMemoryServer } from "mongodb-memory-server";
import mongoose from "mongoose";
import request from "supertest";

// Env must be set before the app is imported.
process.env.JWT_SECRET = "test-secret";
process.env.NODE_ENV = "test";

let mongod;
export const startDb = async () => {
  mongod = await MongoMemoryServer.create();
  await mongoose.connect(mongod.getUri());
};
export const stopDb = async () => {
  await mongoose.disconnect();
  await mongod.stop();
};
export const clearDb = () => mongoose.connection.dropDatabase();

export const { default: app } = await import("../app.js");
export const gemini = await import("../services/geminiService.js");

let n = 0;
export const signup = async (name = "Test User") => {
  const email = `user${++n}@example.com`;
  const res = await request(app).post("/api/auth/register").send({ name, email, password: "password123" });
  return { token: res.body.token, id: res.body.user._id, email, auth: { Authorization: `Bearer ${res.body.token}` } };
};

// Fake Gemini: returns whatever `reply` says, and counts calls.
export const mockGemini = (reply) => {
  const calls = { n: 0, prompts: [], systems: [] };
  gemini.transport.getModel = (_schema, system) => ({
    generateContent: async (prompt) => {
      calls.n++;
      calls.prompts.push(prompt);
      calls.systems.push(system);
      const out = typeof reply === "function" ? reply(prompt) : reply;
      return { response: { text: () => JSON.stringify(out) } };
    },
  });
  return calls;
};
export const goodEval = { score: 80, technical: 80, communication: 70, confidence: 60, problemSolving: 75, feedback: "ok", strengths: ["a"], improvements: ["b"] };
export const questions = (n) => Array.from({ length: n }, (_, i) => `Question ${i + 1}?`);
