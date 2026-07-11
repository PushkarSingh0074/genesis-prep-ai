import express from "express";

import authMiddleware from "../middleware/authMiddleware.js";

import {
  getInterviewResult,
  getInterviewHistory,
  deleteInterview,
} from "../controllers/resultController.js";

const router = express.Router();

// ========================================
// Get User Interview History
// ========================================

router.get(
  "/history/all",
  authMiddleware,
  getInterviewHistory
);

// ========================================
// Get One Interview Result
// ========================================

router.get(
  "/:id",
  authMiddleware,
  getInterviewResult
);

// ========================================
// Delete Interview
// ========================================

router.delete(
  "/:id",
  authMiddleware,
  deleteInterview
);

export default router;