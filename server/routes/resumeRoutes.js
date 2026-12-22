import express from "express";
import authMiddleware from "../middleware/authMiddleware.js";
import { getLatestResume } from "../controllers/resumeController.js";

const router = express.Router();

// Latest resume (resume upload lives in /api/profile/upload-resume)
router.get("/latest", authMiddleware, getLatestResume);

export default router;
