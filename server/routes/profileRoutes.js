import express from "express";
import authMiddleware from "../middleware/authMiddleware.js";
import { limit } from "../middleware/limits.js";
import uploadResumeMiddleware from "../middleware/uploadResume.js";
import {
  getProfile,
  uploadResume,
  updateProfile,
  getResumeHistory,
  deleteResume // ⚡ Added delete controller path variable tracking reference
} from "../controllers/profileController.js";

const router = express.Router();

router.get("/", authMiddleware, getProfile);
router.post("/upload-resume", authMiddleware, ...limit("resume"), uploadResumeMiddleware.single("resume"), uploadResume);

// Dynamic profile sync patches & history retrieval vectors
router.patch("/update", authMiddleware, updateProfile);
router.get("/history", authMiddleware, getResumeHistory);

// ⚡ Explicit Endpoint: Unlinks target record documents and physical file streams
router.delete("/resume", authMiddleware, deleteResume);

export default router;