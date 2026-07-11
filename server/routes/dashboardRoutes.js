import express from "express";
import authMiddleware from "../middleware/authMiddleware.js";
import { getDashboard } from "../controllers/dashboardController.js";

const router = express.Router();

// ============================================
// Dashboard (includes analytics + achievements)
// ============================================
router.get("/", authMiddleware, getDashboard);

export default router;