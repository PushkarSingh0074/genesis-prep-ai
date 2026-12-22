import express from "express";
import {
  createInterview,
  submitAnswer,
  cancelInterview,
} from "../controllers/interviewController.js";
import authMiddleware from "../middleware/authMiddleware.js";
import { limit } from "../middleware/limits.js";

const router = express.Router();

// Apply authMiddleware to protect all paths in this routing module
router.use(authMiddleware);

// ============================================
// 1. Create Interview Session Instance
// ============================================
router.post("/create", ...limit("create"), createInterview);

// ============================================
// 2. Submit Question Answer for Evaluation
// ============================================
router.post("/answer", ...limit("answer"), submitAnswer);

// ============================================
// 3. Cancel Active Session Loop (Soft Abort)
// ============================================
// ✅ Maps directly to the frontend's explicit user exit patch requests
router.patch("/:id/cancel", cancelInterview);

export default router;