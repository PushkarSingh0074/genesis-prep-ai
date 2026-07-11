import express from "express";
import multer from "multer";

import authMiddleware from "../middleware/authMiddleware.js";

import {
  uploadResume,
  getLatestResume,
} from "../controllers/resumeController.js";

const router = express.Router();

// =====================================
// Multer Configuration
// =====================================

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "uploads/");
  },

  filename: (req, file, cb) => {
    cb(
      null,
      Date.now() + "-" + file.originalname
    );
  },
});

const fileFilter = (req, file, cb) => {
  if (file.mimetype === "application/pdf") {
    cb(null, true);
  } else {
    cb(new Error("Only PDF resumes are allowed."), false);
  }
};

const upload = multer({
  storage,
  fileFilter,
});

// =====================================
// Routes
// =====================================

// Upload Resume
router.post(
  "/upload",
  authMiddleware,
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