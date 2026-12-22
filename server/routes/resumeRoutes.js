import express from "express";
import upload from "../middleware/uploadResume.js";

import authMiddleware from "../middleware/authMiddleware.js";
import { limit } from "../middleware/limits.js";

import {
  uploadResume,
  getLatestResume,
} from "../controllers/resumeController.js";

const router = express.Router();

// =====================================
// Routes
// =====================================

// Upload Resume
router.post(
  "/upload",
  authMiddleware,
  ...limit("resume"),
  upload.single("resume"),
  uploadResume
);

// Latest Resume
router.get(
  "/latest",
  authMiddleware,
  getLatestResume
);

export default router;