import express from "express";
import {
  getNotifications,
  markAsRead,
  markAllAsRead,
} from "../controllers/notificationController.js";

import authMiddleware from "../middleware/authMiddleware.js";

const router = express.Router();

// Get all notifications
router.get("/", authMiddleware, getNotifications);

// Mark all notifications as read
router.patch("/read-all", authMiddleware, markAllAsRead);

// Mark one notification as read
router.patch("/:id", authMiddleware, markAsRead);

export default router;