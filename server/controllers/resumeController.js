import fs from "fs";
// ✅ Importing the verified PDFjs Legacy core engine cleanly for Node environments
import * as pdfjsLib from "pdfjs-dist/legacy/build/pdf.mjs";

import Resume from "../models/Resume.js";
import { analyzeResume } from "../services/geminiService.js";

// Helper function to extract text layer dynamically via pdfjs-dist
async function extractTextFromBuffer(buffer) {
  const uint8Array = new Uint8Array(buffer);
  const loadingTask = pdfjsLib.getDocument({ data: uint8Array });
  const pdfDocument = await loadingTask.promise;
  
  let fullText = "";
  
  // Iterate through pages systematically to assemble raw content arrays
  for (let i = 1; i <= pdfDocument.numPages; i++) {
    const page = await pdfDocument.getPage(i);
    const textContent = await page.getTextContent();
    const pageText = textContent.items.map((item) => item.str).join(" ");
    fullText += pageText + "\n";
  }
  
  return fullText;
}

// ============================================
// 1. Upload & Analyze Resume
// ============================================
export const uploadResume = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Please upload a PDF resume.",
      });
    }

    // Read local buffer stream allocated by your upload middleware
    const pdfBuffer = fs.readFileSync(req.file.path);
    
    // ✅ Extracting text layers line-by-line using our PDFjs utility function
    const resumeText = await extractTextFromBuffer(pdfBuffer);

    if (!resumeText || !resumeText.trim()) {
      if (fs.existsSync(req.file.path)) fs.unlinkSync(req.file.path);
      return res.status(400).json({
        success: false,
        message: "Unable to extract structural text layers from the uploaded PDF document.",
      });
    }

    // Analyze text data payload securely via Gemini
    const analysis = await analyzeResume(resumeText);

    // Synchronously strip the local temporary asset block from disk storage
    if (fs.existsSync(req.file.path)) fs.unlinkSync(req.file.path);

    // Upsert or Create a single tracking record collection per user context
    let resume = await Resume.findOne({ user: req.user._id });

    if (resume) {
      resume.fileName = req.file.originalname;
      resume.resumeText = resumeText;
      resume.atsScore = analysis.atsScore;
      resume.strengths = analysis.strengths;
      resume.missingSkills = analysis.missingSkills;
      resume.recommendations = analysis.recommendations;
      resume.uploadedAt = new Date();
      await resume.save();
    } else {
      resume = await Resume.create({
        user: req.user._id,
        fileName: req.file.originalname,
        resumeText,
        atsScore: analysis.atsScore,
        strengths: analysis.strengths,
        missingSkills: analysis.missingSkills,
        recommendations: analysis.recommendations,
      });
    }

    return res.status(201).json({
      success: true,
      message: "Resume processed and analyzed via Gemini AI successfully! 🎉",
      resume,
    });

  } catch (error) {
    if (req.file && fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path);
    }

    console.error("💥 Resume Upload Error:", error.message);
    return res.status(500).json({
      success: false,
      message: error.message || "Resume upload and extraction routine failed internally.",
    });
  }
};

// ============================================
// 2. Get Latest Resume
// ============================================
export const getLatestResume = async (req, res) => {
  try {
    const resume = await Resume.findOne({ user: req.user._id });

    if (!resume) {
      return res.status(404).json({
        success: false,
        message: "No resume document found matching this authenticated profile.",
      });
    }

    return res.status(200).json({
      success: true,
      resume,
    });

  } catch (error) {
    console.error("💥 Error inside getLatestResume Controller:", error.message);
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to locate historical profile resume logs.",
    });
  }
};