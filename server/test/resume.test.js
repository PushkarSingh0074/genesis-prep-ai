import { test, before, after, beforeEach } from "node:test";
import assert from "node:assert/strict";
import fs from "fs";
import request from "supertest";
import mongoose from "mongoose";
import { app, startDb, stopDb, clearDb, signup, mockGemini } from "./helpers.js";

before(startDb);
after(stopDb);
beforeEach(clearDb);

// A small real PDF with enough text to pass the "too short" check.
const pdf = () => {
  const lines = ["Jane Tester - Software Engineer", "Skills: JavaScript, TypeScript, React, Node.js, Express, MongoDB, Docker, AWS, REST APIs, Git", "Experience: Backend developer at Acme Corp 2022-2025 building payment APIs and Redis caching.", "Projects: Interview prep platform with Express, MongoDB and Gemini; real-time chat app with WebSockets.", "Education: BSc Computer Science, 2022."];
  const t = "BT /F1 11 Tf 14 TL 40 740 Td " + lines.map((l) => `(${l}) Tj T*`).join(" ") + " ET";
  const objs = ["<< /Type /Catalog /Pages 2 0 R >>", "<< /Type /Pages /Kids [3 0 R] /Count 1 >>", "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>", `<< /Length ${t.length} >>\nstream\n${t}\nendstream`, "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>"];
  let out = "%PDF-1.4\n";
  const offs = [];
  objs.forEach((o, i) => { offs.push(out.length); out += `${i + 1} 0 obj\n${o}\nendobj\n`; });
  const x = out.length;
  out += `xref\n0 ${objs.length + 1}\n0000000000 65535 f \n` + offs.map((o) => `${String(o).padStart(10, "0")} 00000 n \n`).join("") + `trailer\n<< /Size ${objs.length + 1} /Root 1 0 R >>\nstartxref\n${x}\n%%EOF\n`;
  return Buffer.from(out);
};
const analysis = { atsScore: 82, summary: "Backend engineer.", strengths: ["APIs"], missingSkills: ["Kubernetes"], recommendations: ["Add metrics"], projectsCount: 2, certsCount: 0, experienceLevel: "Junior", keywordsFound: ["Node.js"], missingKeywords: [], targetRoles: ["Backend"], companyMatch: { Google: 70 } };
const upload = (u) => request(app).post("/api/profile/upload-resume").set(u.auth).attach("resume", pdf(), "resume.pdf");
const cleanFiles = async () => { for (const r of await mongoose.connection.collection("resumes").find().toArray()) if (r.filePath && fs.existsSync(r.filePath)) fs.unlinkSync(r.filePath); };

test("a real PDF upload succeeds, is analysed and saved; a second upload replaces the first", async () => {
  const u = await signup();
  const calls = mockGemini(analysis);
  const res = await upload(u);
  assert.equal(res.status, 200, JSON.stringify(res.body));
  assert.equal(res.body.resume.atsScore, 82);
  assert.match(res.body.resume.resumeText, /Backend developer at Acme Corp/);
  assert.equal(calls.n, 1);
  assert.equal(String(res.body.user.resume._id), String(res.body.resume._id));
  assert.equal((await request(app).get("/api/resume/latest").set(u.auth)).status, 200);

  assert.equal((await upload(u)).status, 200);
  assert.equal(await mongoose.connection.collection("resumes").countDocuments({ user: new mongoose.Types.ObjectId(u.id) }), 1, "old resume replaced, not duplicated");
  await cleanFiles();
});

test("when Gemini is busy the upload answers 503 and keeps the old resume", async () => {
  const u = await signup();
  mockGemini(analysis);
  await upload(u);
  mockGemini(() => { throw Object.assign(new Error("overloaded"), { status: 503 }); });
  const res = await upload(u);
  assert.equal(res.status, 503);
  assert.equal(await mongoose.connection.collection("resumes").countDocuments({ user: new mongoose.Types.ObjectId(u.id) }), 1, "old resume kept");
  await cleanFiles();
});
