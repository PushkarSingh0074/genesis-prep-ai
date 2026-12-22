import Interview from "../models/Interview.js";
import Notification from "../models/Notification.js";
// ⚡ Step 1: Import User model
import User from "../models/User.js";

import {
  generateQuestions,
  evaluateAnswer,
} from "../services/geminiService.js";

// ============================================
// 1. Generate Interview Questions
// ============================================
export const createInterview = async (req, res) => {
  try {
    const {
      company,
      interviewType,
      difficulty,
      questionCount,
      mode,
      resumeBased,
      resumeText,
    } = req.body;

    const count = Number(questionCount);
    if (!company || !interviewType || !difficulty || !["voice", "text"].includes(mode) || !Number.isInteger(count) || count < 1 || count > 20) {
      return res.status(400).json({ success: false, message: "Invalid interview settings." });
    }

    // Resume text comes from the client; fall back to the user's saved resume so it can't be skipped.
    const useResume = Boolean(resumeBased);
    const resume = useResume ? String(resumeText || "") : "";

    const questions = await generateQuestions(
      company,
      interviewType,
      difficulty,
      count,
      resume,
      useResume && Boolean(resume.trim())
    );

    const interview = await Interview.create({
      user: req.user._id,
      company,
      interviewType,
      difficulty,
      mode,
      resumeBased: useResume,
      questionCount: questions.length,
      status: "in-progress",
      questions: questions.map((q) => ({
        question: q,
      })),
    });

    return res.status(201).json({
      success: true,
      interview,
    });

  } catch (error) {
    console.error("💥 Error inside createInterview Controller:", error.message);
    return res.status(500).json({
      success: false,
      message: error.message || "Question generation failed internally.",
    });
  }
};

// ============================================
// 2. Evaluate Candidate Answer (UPDATED)
// ============================================
export const submitAnswer = async (req, res) => {
  try {
    const {
      interviewId,
      questionIndex,
      answer,
      duration,
    } = req.body;

    if (typeof answer !== "string" || !answer.trim()) {
      return res.status(400).json({ success: false, message: "Answer cannot be empty." });
    }

    // Scope to the logged-in user: otherwise anyone could answer (and score) someone else's interview.
    const interview = await Interview.findOne({ _id: interviewId, user: req.user._id });

    if (!interview) {
      return res.status(404).json({
        success: false,
        message: "Interview not found",
      });
    }

    if (interview.completed) {
      return res.status(409).json({ success: false, message: "Interview already completed." });
    }

    const currentQuestion = interview.questions[questionIndex];

    if (!currentQuestion) {
      return res.status(400).json({
        success: false,
        message: "Invalid question index",
      });
    }

    const result = await evaluateAnswer(
      currentQuestion.question,
      answer
    );

    // 1. Replaced: Storing individual sub-metrics inside the current question document
    currentQuestion.answer = answer;
    currentQuestion.feedback = result.feedback;
    currentQuestion.score = result.score;
    currentQuestion.technical = result.technical || 0;
    currentQuestion.communication = result.communication || 0;
    currentQuestion.confidence = result.confidence || 0;
    currentQuestion.problemSolving = result.problemSolving || 0;
    currentQuestion.strengths = result.strengths || [];
    currentQuestion.improvements = result.improvements || [];

    await interview.save();

    const completed = interview.questions.every(
      (q) => q.answer && q.score !== undefined
    );

    if (completed) {
      // 2. Replaced: Cumulative score reductions and global averages assignment logic
      const totalScore = interview.questions.reduce(
        (sum, q) => sum + (q.score || 0),
        0
      );
      const totalTechnical = interview.questions.reduce(
        (sum, q) => sum + (q.technical || 0),
        0
      );
      const totalCommunication = interview.questions.reduce(
        (sum, q) => sum + (q.communication || 0),
        0
      );
      const totalConfidence = interview.questions.reduce(
        (sum, q) => sum + (q.confidence || 0),
        0
      );
      const totalProblemSolving = interview.questions.reduce(
        (sum, q) => sum + (q.problemSolving || 0),
        0
      );

      interview.overallScore = Math.round(
        totalScore / interview.questions.length
      );
      interview.technical = Math.round(
        totalTechnical / interview.questions.length
      );
      interview.communication = Math.round(
        totalCommunication / interview.questions.length
      );
      interview.confidence = Math.round(
        totalConfidence / interview.questions.length
      );
      interview.problemSolving = Math.round(
        totalProblemSolving / interview.questions.length
      );

      interview.completed = true;
      interview.status = "completed";
      
      if (typeof duration === "number") {
        interview.duration = duration;
      } else {
        interview.duration = 0; 
      }

      interview.strengths = [
        ...new Set(
          interview.questions.flatMap((q) => q.strengths || [])
        ),
      ];

      interview.improvements = [
        ...new Set(
          interview.questions.flatMap((q) => q.improvements || [])
        ),
      ];

      await interview.save();

      // ============================================
      // ⚡ Update User Statistics & Streak
      // ============================================
      const user = await User.findById(interview.user);

      if (user) {
        const today = new Date();

        // Normalize dates to ignore time
        const todayDate = new Date(
          today.getFullYear(),
          today.getMonth(),
          today.getDate()
        );

        if (user.lastInterviewDate) {
          const last = new Date(user.lastInterviewDate);
          const lastDate = new Date(
            last.getFullYear(),
            last.getMonth(),
            last.getDate()
          );

          const diffDays = Math.floor(
            (todayDate - lastDate) / (1000 * 60 * 60 * 24)
          );

          if (diffDays === 1) {
            // Continued streak
            user.currentStreak += 1;
          } else if (diffDays > 1) {
            // Missed one or more days -> reset to 1
            user.currentStreak = 1;
          }
          // Note: if diffDays === 0, they already practiced today; streak is unchanged.
        } else {
          // First interview ever
          user.currentStreak = 1;
        }

        user.lastInterviewDate = today;
        user.totalInterviews += 1;
        user.interviewsCompleted += 1;
        
        user.averageScore = Math.round(
          ((user.averageScore * (user.interviewsCompleted - 1)) + interview.overallScore) /
            user.interviewsCompleted
        );

        await user.save();
      }

      // ============================================
      // Create Dynamic Notifications
      // ============================================
      await Notification.create({
        user: interview.user,
        type: "interview",
        title: "Interview Completed",
        message: `You completed your ${interview.interviewType} interview for ${interview.company}.`,
      });

      if (interview.overallScore >= 90) {
        await Notification.create({
          user: interview.user,
          type: "score",
          title: "Excellent Performance",
          message: `You scored ${interview.overallScore}/100 in your interview.`,
        });
      }

      const interviewCount = await Interview.countDocuments({
        user: interview.user,
        completed: true,
      });

      if (interviewCount === 1) {
        await Notification.create({
          user: interview.user,
          type: "achievement",
          title: "Achievement Unlocked",
          message: "Congratulations! You completed your first interview.",
        });
      }
    }

    return res.status(200).json({
      success: true,
      completed,
      result,
      overallScore: interview.overallScore,
    });

  } catch (error) {
    console.error("💥 Error inside submitAnswer Controller:", error.message);
    return res.status(500).json({
      success: false,
      message: error.message || "Answer evaluation failed internally.",
    });
  }
};

// ============================================
// 3. Cancel Active Session Loop (Soft Abort)
// ============================================
export const cancelInterview = async (req, res) => {
  try {
    const interview = await Interview.findOne({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!interview) {
      return res.status(404).json({
        success: false,
        message: "Interview not found",
      });
    }

    interview.status = "cancelled";
    interview.completed = false;

    await interview.save();

    return res.status(200).json({
      success: true,
      message: "Interview cancelled successfully.",
    });
  } catch (error) {
    console.error("💥 Error inside cancelInterview Controller:", error.message);
    return res.status(500).json({
      success: false,
      message: error.message || "Internal server error during cancellation.",
    });
  }
};