import Interview from "../models/Interview.js";

// ============================================
// 1. Get Single Interview Result Document
// ============================================
export const getInterviewResult = async (req, res) => {
  try {
    const interview = await Interview.findOne({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!interview) {
      return res.status(404).json({
        success: false,
        message: "Interview session record not found.",
      });
    }

    return res.status(200).json({
      success: true,
      interview,
    });

  } catch (error) {
    console.error("💥 Error inside getInterviewResult Controller:", error.message);
    return res.status(500).json({
      success: false,
      message: error.message || "Unable to recover result session parameters.",
    });
  }
};

// ============================================
// 2. Get User Interview History List
// ============================================
export const getInterviewHistory = async (req, res) => {
  try {
    // ✅ Change 1 & 2: Added structural filter gates and expanded output property selections
    const interviews = await Interview.find({
      user: req.user._id,
      completed: true, // Filters out active, broken, or aborted placeholder loops
    })
      .sort({ createdAt: -1 })
      .select(
        "company interviewType difficulty mode overallScore status completed createdAt duration questionCount resumeBased questions.question"
      )
      .lean();

    // Older records have questionCount 0: derive it from the questions, then don't ship them
    for (const i of interviews) {
      i.questionCount = i.questionCount || i.questions?.length || 0;
      delete i.questions;
    }

    return res.status(200).json({
      success: true,
      interviews,
    });

  } catch (error) {
    console.error("💥 Error inside getInterviewHistory Controller:", error.message);
    return res.status(500).json({
      success: false,
      message: error.message || "History metrics collection lookup breakdown.",
    });
  }
};

// ============================================
// 3. Hard Delete Interview Session Record
// ============================================
export const deleteInterview = async (req, res) => {
  try {
    const interview = await Interview.findOne({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!interview) {
      return res.status(404).json({
        success: false,
        message: "Interview session target record not found.",
      });
    }

    // Standard deep-removal operation retained per spec constraints
    await interview.deleteOne();

    return res.status(200).json({
      success: true,
      message: "Interview session deleted permanently from database records successfully.",
    });

  } catch (error) {
    console.error("💥 Error inside deleteInterview Controller:", error.message);
    return res.status(500).json({
      success: false,
      message: error.message || "Delete execution handler encountered a breakdown.",
    });
  }
};