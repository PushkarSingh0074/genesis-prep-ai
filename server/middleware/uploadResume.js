import multer from "multer";
import path from "path";
import fs from "fs";
import crypto from "crypto";

// Create uploads/resumes folder if it doesn't exist
const uploadPath = "uploads/resumes";

if (!fs.existsSync(uploadPath)) {
  fs.mkdirSync(uploadPath, { recursive: true });
}

// Storage Settings Configurations Setup Arrays
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadPath);
  },

  filename: (req, file, cb) => {
    // Unguessable name: /uploads is served publicly, so the URL itself is the secret
    const uniqueName = crypto.randomUUID();

    cb(
      null,
      uniqueName + path.extname(file.originalname)
    );
  },
});

// Accept only PDF
const fileFilter = (req, file, cb) => {
  if (file.mimetype === "application/pdf") {
    cb(null, true);
  } else {
    cb(
      new Error("Only PDF resumes are allowed."),
      false
    );
  }
};

const uploadResume = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5 MB Max File size limits bounds restrictions
  },
});

export default uploadResume;