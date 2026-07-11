import Interview from "../models/Interview.js";
import Resume from "../models/Resume.js";
import User from "../models/User.js";

// ============================================
// Fetch Analytics Payload Context Data Stream
// ============================================
export const getDashboard = async (req, res) => {
  try {
    const userId = req.user._id;

    // Fetch all completed interviews securely
    const interviews = await Interview.find({
      user: userId,
      completed: true,
    }).sort({ createdAt: -1 });

    // Fetch the user's latest analyzed resume profile payload context
    const resume = await Resume.findOne({ user: userId }).sort({ uploadedAt: -1 });

    // Sync document selection variables to pull your true baseline user "name" field property
    const user = await User.findById(userId).select("name email");

    const totalInterviews = interviews.length;

    // ============================================
    // Average Score
    // ============================================
    const averageScore =
      totalInterviews > 0
        ? Math.round(
            interviews.reduce(
              (sum, interview) => sum + (interview.overallScore || 0),
              0
            ) / totalInterviews
          )
        : 0;

    // ============================================
    // Best Score
    // ============================================
    const bestScore =
      totalInterviews > 0
        ? Math.max(...interviews.map((interview) => interview.overallScore || 0))
        : 0;

    // ============================================
    // True Consecutive Day Streak
    // ============================================
    let currentStreak = 0;

    if (interviews.length > 0) {
      const uniqueSortedDates = [
        ...new Set(
          interviews.map((i) => new Date(i.createdAt).toISOString().split("T")[0])
        ),
      ].sort((a, b) => new Date(b) - new Date(a));

      const todayStr = new Date().toISOString().split("T")[0];
      const yesterdayStr = new Date(Date.now() - 86400000).toISOString().split("T")[0];

      if (uniqueSortedDates[0] === todayStr || uniqueSortedDates[0] === yesterdayStr) {
        currentStreak = 1;
        
        for (let i = 0; i < uniqueSortedDates.length - 1; i++) {
          const currentDay = new Date(uniqueSortedDates[i]);
          const previousDay = new Date(uniqueSortedDates[i + 1]);
          const dateDifference = (currentDay - previousDay) / (1000 * 60 * 60 * 24);

          if (dateDifference === 1) {
            currentStreak++;
          } else if (dateDifference > 1) {
            break;
          }
        }
      }
    }

    // ============================================
    // Dynamic Metrics Aggregation by Category
    // ============================================
    const interviewTypeStats = {};

    interviews.forEach((interview) => {
      const type = interview.interviewType || "Other";

      if (!interviewTypeStats[type]) {
        interviewTypeStats[type] = {
          count: 0,
          totalScore: 0,
        };
      }

      interviewTypeStats[type].count++;
      interviewTypeStats[type].totalScore += interview.overallScore || 0;
    });

    // 1. Pie Chart Array Generation: Counts interviews taken by context type
    const interviewDistribution = Object.entries(interviewTypeStats).map(
      ([type, value]) => ({
        name: type,
        value: value.count,
      })
    );

    // 2. Bar Chart Array Generation: Evaluates accurate average performance tracking
    const interviewPerformance = Object.entries(interviewTypeStats).map(
      ([type, value]) => ({
        topic: type,
        score: Math.round(value.totalScore / value.count),
      })
    );

    // Legacy fallback mapping preservation hook
    let weakTopic = "N/A";
    let lowestAverage = Infinity;
    Object.keys(interviewTypeStats).forEach((topic) => {
      const avg = interviewTypeStats[topic].totalScore / interviewTypeStats[topic].count;
      if (avg < lowestAverage) {
        lowestAverage = avg;
        weakTopic = topic;
      }
    });

    // ============================================
    // Readiness Multiplier Formula 
    // ============================================
    const readinessPercentage = Math.min(
      100,
      Math.round(averageScore * 0.8 + Math.min(totalInterviews * 2, 20))
    );

    const recentInterviews = interviews.slice(0, 5);

    const skillMastery = Object.keys(interviewTypeStats).map((topic) => ({
      topic,
      value: Math.round(interviewTypeStats[topic].totalScore / interviewTypeStats[topic].count),
    }));

    // ============================================
    // Contextual AI Recommendations Builder
    // ============================================
    const recommendations = [];

    if (averageScore < 60) {
      recommendations.push("Practice more technical interviews to improve confidence.");
    }

    if (weakTopic !== "N/A") {
      recommendations.push(`Focus on improving your performance markers across ${weakTopic}.`);
    }

    if (resume?.atsScore < 75) {
      recommendations.push("Improve your resume ATS score before applying to roles.");
    }

    if (recommendations.length === 0) {
      recommendations.push("Excellent progress! Continue taking mock interviews regularly.");
    }

    // ============================================
    // Achievement Engine
    // ============================================
    const totalQuestions = interviews.reduce(
      (sum, interview) => sum + (interview.questionCount || interview.questions?.length || 0),
      0
    );

    const achievements = [
      {
        id: "first-interview",
        title: "First Interview",
        description: "Complete your first mock interview.",
        category: "Interview",
        xp: 20,
        unlocked: totalInterviews >= 1,
        progress: Math.min(totalInterviews, 1),
        target: 1,
      },
      {
        id: "ten-interviews",
        title: "10 Interviews",
        description: "Successfully complete 10 interviews.",
        category: "Interview",
        xp: 100,
        unlocked: totalInterviews >= 10,
        progress: totalInterviews,
        target: 10,
      },
      {
        id: "high-scorer",
        title: "High Scorer",
        description: "Score at least 90 in an interview.",
        category: "Performance",
        xp: 120,
        unlocked: bestScore >= 90,
        progress: bestScore,
        target: 90,
      },
      {
        id: "perfect-interview",
        title: "Perfect Interview",
        description: "Achieve a perfect score of 100.",
        category: "Performance",
        xp: 250,
        unlocked: bestScore >= 100,
        progress: bestScore,
        target: 100,
      },
      {
        id: "seven-day-streak",
        title: "7 Day Streak",
        description: "Complete interviews on seven consecutive days.",
        category: "Consistency",
        xp: 150,
        unlocked: currentStreak >= 7,
        progress: currentStreak,
        target: 7,
      },
      {
        id: "century-club",
        title: "Century Club",
        description: "Answer 100 interview questions.",
        category: "Interview",
        xp: 200,
        unlocked: totalQuestions >= 100,
        progress: totalQuestions,
        target: 100,
      },
      {
        id: "resume-ready",
        title: "Resume Ready",
        description: "Upload and analyze your resume.",
        category: "Resume",
        xp: 50,
        unlocked: !!resume,
        progress: resume ? 1 : 0,
        target: 1,
      },
    ];

    // ============================================
    // Synchronize User Statistics
    // ============================================
    await User.findByIdAndUpdate(userId, {
      totalInterviews,
      averageScore,
      interviewsCompleted: totalInterviews,
    });

    // ============================================
    // Unified Response Envelope Output
    // ============================================
    return res.status(200).json({
      success: true,
      user: {
        name: user?.name || "Developer", 
        fullName: user?.name || "Developer", 
        email: user?.email,
        achievementsCount: achievements.filter((a) => a.unlocked).length,
      },
      metrics: {
        totalInterviews,
        averageScore,
        bestScore,
        currentStreak,
        readinessPercentage,
        weakTopic,
        interviewsThisWeek: interviews.filter((interview) => {
          const diff = Date.now() - new Date(interview.createdAt).getTime();
          return diff <= 7 * 24 * 60 * 60 * 1000;
        }).length,
      },
      skillMastery,
      recentInterviews,
      allInterviews: interviews,
      interviewDistribution, 
      interviewPerformance,  
      recommendations,
      achievements,
      resume: resume ? { atsScore: resume.atsScore } : null,
    });
  } catch (error) {
    console.error("💥 Dashboard Controller Core Execution Error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to load dashboard parameters internally.",
    });
  }
};