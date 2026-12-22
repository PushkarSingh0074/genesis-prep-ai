import Resume from "../models/Resume.js";

// ============================================
// 2. Get Latest Resume
// ============================================
export const getLatestResume = async (req, res) => {
  try {
    const resume = await Resume.findOne({ user: req.user._id });

    // No resume yet is a normal state, not an error (a 404 just spams the browser console)
    return res.status(200).json({
      success: true,
      resume: resume || null,
    });

  } catch (error) {
    console.error("💥 Error inside getLatestResume Controller:", error.message);
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to locate historical profile resume logs.",
    });
  }
};