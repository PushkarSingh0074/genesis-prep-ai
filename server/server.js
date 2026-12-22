import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import path from "path";
import fs from "fs";
import Resume from "./models/Resume.js";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import connectDB, { pingDB, startKeepAlive } from "./config/db.js";

// Routes Imports
import authRoutes from "./routes/authRoutes.js";
import dashboardRoutes from "./routes/dashboardRoutes.js";
import interviewRoutes from "./routes/interviewRoutes.js";
import resultRoutes from "./routes/resultRoutes.js";
import resumeRoutes from "./routes/resumeRoutes.js";
import notificationRoutes from "./routes/notificationRoutes.js";
import profileRoutes from "./routes/profileRoutes.js";

// Load Environment Variables
dotenv.config();

// Connect Database
connectDB();
startKeepAlive();

// Create Express App
const app = express();

// Middlewares
app.set("trust proxy", 1); // behind Render's proxy: real client IP for rate limiting
app.use(helmet({ crossOriginResourcePolicy: { policy: "cross-origin" } }));
app.use(cors(process.env.CORS_ORIGIN ? { origin: process.env.CORS_ORIGIN.split(",") } : undefined));
app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true }));

// Brute-force guard on login/register
app.use("/api/auth", rateLimit({ windowMs: 15 * 60 * 1000, limit: 50, standardHeaders: true, legacyHeaders: false }));

// Resume PDFs: serve from disk if present, else from the copy kept in MongoDB (Render's disk is wiped on restart)
app.get("/uploads/resumes/:name", async (req, res, next) => {
  const { name } = req.params;
  if (!/^[\w-]+\.pdf$/.test(name)) return next();
  if (fs.existsSync(path.join(process.cwd(), "uploads", "resumes", name))) return next();
  try {
    const doc = await Resume.findOne({ filePath: { $regex: `${name.replace(/[.]/g, "\\.")}$` } }).select("+fileData");
    if (!doc?.fileData) return next();
    res.type("application/pdf").send(doc.fileData);
  } catch {
    next();
  }
});

// ⚡ Static assets serving for uploaded resume files
app.use(
  "/uploads",
  express.static(path.join(process.cwd(), "uploads"))
);

// Health: touches MongoDB, so pinging this URL keeps both Render and Atlas awake
app.get("/api/health", async (req, res) => {
  try {
    res.status(200).json({ success: true, db: await pingDB() });
  } catch (e) {
    res.status(503).json({ success: false, db: false });
  }
});

// Home Route
app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "🚀 AI Interview Platform Backend Running Successfully",
  });
});

// ======================================
// API Routes
// ======================================
app.use("/api/auth", authRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/interview", interviewRoutes);
app.use("/api/results", resultRoutes);
app.use("/api/resume", resumeRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/profile", profileRoutes);

// ======================================
// Global Error Handler
// ======================================
app.use((err, req, res, next) => {
  console.error("💥 GLOBAL ERROR:", err.stack || err.message);

  res.status(err.status || 500).json({
    success: false,
    message: err.message || "Internal Server Error",
  });
});

// ======================================
// Start Server
// ======================================
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`✅ Server running on http://localhost:${PORT}`);
});