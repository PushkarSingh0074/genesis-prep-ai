import fs from "fs";
import path from "path";
import * as pdfjs from "pdfjs-dist/legacy/build/pdf.mjs";
import User from "../models/User.js";
import Resume from "../models/Resume.js";
import { analyzeResume } from "../services/geminiService.js";

const MAX_PDF_PAGES = 15; // a resume is 1-3 pages; stops a huge PDF tying up the server

// ========================================
// Helper: Securely Extract text using pdfjs-dist (Node Build)
// ========================================
const extractTextFromPdf = async (filePath) => {
  try {
    const data = new Uint8Array(fs.readFileSync(filePath));
    const pdf = await pdfjs.getDocument({ data }).promise;
    let fullText = "";

    for (let i = 1; i <= Math.min(pdf.numPages, MAX_PDF_PAGES); i++) {
      const page = await pdf.getPage(i);
      const textContent = await page.getTextContent();
      
      const pageText = textContent.items
        .map((item) => ("str" in item ? item.str : ""))
        .join(" ");
        
      fullText += pageText + " ";
    }

    return fullText;
  } catch (err) {
    throw new Error(`Failed to parse PDF: ${err.message}`);
  }
};

// ========================================
// 1. Get Logged-in User Profile
// ========================================
export const getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id)
      .select("-password")
      .populate("resume");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User profile records could not be found.",
      });
    }

    let userObj = user.toObject();

    if (userObj.resume?.filePath) {
      const baseUrl = `${req.protocol}://${req.get("host")}`;
      const relativePath = userObj.resume.filePath.replace(/\\/g, "/");
      userObj.resume.fileUrl = `${baseUrl}/${relativePath}`;
    }

    return res.status(200).json({
      success: true,
      user: userObj,
    });

  } catch (error) {
    console.error("💥 Error inside getProfile Controller:", error);
    return res.status(500).json({
      success: false,
      message: "Internal server error retrieving user profile.",
    });
  }
};

// ========================================
// 2. Upload Resume Document Context (With Cleanup & Validation)
// ========================================
export const uploadResume = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Please select and upload a valid file stream.",
      });
    }

    if (!fs.existsSync(req.file.path)) {
      return res.status(404).json({
        success: false,
        message: "Uploaded resume file could not be located on the server storage.",
      });
    }

    // The mimetype comes from the client; check the file really is a PDF.
    const head = Buffer.alloc(5);
    const fd = fs.openSync(req.file.path, "r");
    fs.readSync(fd, head, 0, 5, 0);
    fs.closeSync(fd);
    if (head.toString() !== "%PDF-") {
      fs.unlinkSync(req.file.path);
      return res.status(400).json({ success: false, message: "That file is not a valid PDF." });
    }

    const rawExtractedText = await extractTextFromPdf(req.file.path);
    
    const normalizedResumeText = (rawExtractedText || "")
      .replace(/\s+/g, " ")
      .trim();

    // ⚡ Validation Guard: Reject PDFs with insufficient structural characters
    if (normalizedResumeText.length < 200) {
      if (fs.existsSync(req.file.path)) {
        fs.unlinkSync(req.file.path); // Remove the invalid uploaded file immediately
      }
      return res.status(400).json({
        success: false,
        message: "This doesn't appear to be a valid resume. Document text content is too short."
      });
    }

    const truncatedResumeText = normalizedResumeText.slice(0, 12000);

    const existingUser = await User.findById(req.user._id).populate("resume");

    console.log(`Routing ${truncatedResumeText.length} characters directly to Gemini...`);
    const analysisResult = await analyzeResume(truncatedResumeText);

    if (!analysisResult) {
      throw new Error("Gemini service failed to analyze the target text parameters.");
    }

    const newResume = await Resume.create({
      user: req.user._id,
      fileName: req.file.originalname || req.file.filename,
      filePath: req.file.path,
      fileData: fs.readFileSync(req.file.path),
      resumeText: truncatedResumeText, 
      atsScore: analysisResult.atsScore ?? 70,
      summary: analysisResult.summary ?? "",
      strengths: analysisResult.strengths ?? [],
      missingSkills: analysisResult.missingSkills ?? [],
      recommendations: analysisResult.recommendations ?? [],
      projectsCount: analysisResult.projectsCount ?? 0,
      certsCount: analysisResult.certsCount ?? 0,
      experienceLevel: analysisResult.experienceLevel ?? "Fresher",
      keywordsFound: analysisResult.keywordsFound ?? [],
      missingKeywords: analysisResult.missingKeywords ?? [],
      targetRoles: analysisResult.targetRoles ?? [],
      companyMatch: analysisResult.companyMatch ?? {},
      uploadedAt: new Date(),
    });

    const updatedUser = await User.findByIdAndUpdate(
      req.user._id, 
      { resume: newResume._id },
      { new: true }
    )
    .select("-password")
    .populate("resume");

    // Remove the previous resume only now that the new one is saved (a failed analysis must not lose it)
    if (existingUser && existingUser.resume) {
      try {
        // Unlink old physical file asset from storage disk array
        if (existingUser.resume.filePath && fs.existsSync(existingUser.resume.filePath)) {
          fs.unlinkSync(existingUser.resume.filePath);
        }
        // Remove old document record entry from collections
        await Resume.findByIdAndDelete(existingUser.resume._id);
      } catch (cleanupError) {
        console.error("⚠️ Background legacy file cleanup exception:", cleanupError.message);
      }
    }

    let userObj = updatedUser.toObject();
    let resumeObj = newResume.toObject();

    if (resumeObj.filePath) {
      const baseUrl = `${req.protocol}://${req.get("host")}`;
      const relativePath = resumeObj.filePath.replace(/\\/g, "/");
      const computedUrl = `${baseUrl}/${relativePath}`;
      resumeObj.fileUrl = computedUrl;
      if (userObj.resume) userObj.resume.fileUrl = computedUrl;
    }

    return res.status(200).json({
      success: true,
      message: "Resume uploaded and synchronized successfully.",
      user: userObj,
      resume: resumeObj,
    });
  } catch (error) {
    console.error("💥 Error inside uploadResume Controller:", error);
    // Cleanup incoming stream if execution breaks midway during analysis phases
    if (req.file?.path && fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path);
    }
    return res.status(error.status === 503 ? 503 : 500).json({
      success: false,
      message: error.message || "Internal server error saving attached profile resume document.",
    });
  }
};

// ========================================
// 3. Update User Profile Fields
// ========================================
export const updateProfile = async (req, res) => {
  try {
    const {
      name,
      phone,
      college,
      branch,
      year,
      linkedin,
      github,
      resume,
    } = req.body;

    const updatedFields = { name, phone, college, branch, year, linkedin, github };
    if (resume === null) {
      updatedFields.resume = null;
    }

    const updatedUser = await User.findByIdAndUpdate(
      req.user._id,
      updatedFields,
      { 
        new: true, 
        runValidators: true 
      }
    ).select("-password").populate("resume");

    if (!updatedUser) {
      return res.status(404).json({ 
        success: false, 
        message: "User context map could not be verified." 
      });
    }

    let userObj = updatedUser.toObject();
    if (userObj.resume?.filePath) {
      const baseUrl = `${req.protocol}://${req.get("host")}`;
      const relativePath = userObj.resume.filePath.replace(/\\/g, "/");
      userObj.resume.fileUrl = `${baseUrl}/${relativePath}`;
    }

    return res.status(200).json({
      success: true,
      message: "Identity fields stored securely.",
      user: userObj
    });
  } catch (error) {
    console.error("💥 Error inside updateProfile Controller:", error.message);
    return res.status(500).json({ 
      success: false, 
      message: "Failed to preserve identity edits safely." 
    });
  }
};

// ========================================
// 4. Get Historical Resume Iterations
// ========================================
export const getResumeHistory = async (req, res) => {
  try {
    const history = await Resume.find({ user: req.user._id }).sort({ uploadedAt: -1 });
    
    const historicalArray = history.map((item) => {
      let itemObj = item.toObject();
      if (itemObj.filePath) {
        const baseUrl = `${req.protocol}://${req.get("host")}`;
        const relativePath = itemObj.filePath.replace(/\\/g, "/");
        itemObj.fileUrl = `${baseUrl}/${relativePath}`;
      }
      return itemObj;
    });

    return res.status(200).json({
      success: true,
      history: historicalArray
    });
  } catch (error) {
    console.error("💥 Error inside getResumeHistory Controller:", error.message);
    return res.status(500).json({ 
      success: false, 
      message: "Failed to recover timeline history arrays." 
    });
  }
};

// ========================================
// 5. Delete Current Resume Reference and Asset File
// ========================================
export const deleteResume = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).populate("resume");

    if (!user || !user.resume) {
      return res.status(404).json({
        success: false,
        message: "No active resume document could be located to execute erasure routine."
      });
    }

    if (user.resume.filePath && fs.existsSync(user.resume.filePath)) {
      fs.unlinkSync(user.resume.filePath);
    }

    await Resume.findByIdAndDelete(user.resume._id);

    user.resume = null;
    await user.save();

    return res.status(200).json({
      success: true,
      message: "Resume unlinked and binary storage asset unlinked safely."
    });
  } catch (error) {
    console.error("💥 Error inside deleteResume Controller:", error);
    return res.status(500).json({
      success: false,
      message: "Internal framework dropout removing target analytical index profile structures."
    });
  }
};