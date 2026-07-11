import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },

    password: {
      type: String,
      required: true,
    },

    profileImage: {
      type: String,
      default: "",
    },

    // Resume File Path
    resume: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Resume",
      default: null,
    },

    // User Skills
    skills: [
      {
        type: String,
      },
    ],

    // =============================
    // AI Resume Analysis
    // =============================

    resumeAnalysis: {
      atsScore: {
        type: Number,
        default: 0,
      },

      strengths: [
        {
          type: String,
        },
      ],

      missingSkills: [
        {
          type: String,
        },
      ],

      recommendations: [
        {
          type: String,
        },
      ],

      analyzedAt: {
        type: Date,
      },
    },

    role: {
      type: String,
      enum: ["user", "admin"],
      default: "user",
    },

    // Statistics
    totalInterviews: {
      type: Number,
      default: 0,
    },

    averageScore: {
      type: Number,
      default: 0,
    },

    interviewsCompleted: {
      type: Number,
      default: 0,
    },

    // ⚡ Added Streak Fields
    lastInterviewDate: {
      type: Date,
      default: null,
    },

    currentStreak: {
      type: Number,
      default: 0,
    },

    // Achievements
    achievements: [
      {
        type: String,
      },
    ],
  },
  {
    timestamps: true,
  }
);

const User = mongoose.model("User", userSchema);

export default User;