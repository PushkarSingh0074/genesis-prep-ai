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

    // Profile details edited on the Profile page (without these Mongoose silently drops them)
    phone: { type: String, default: "", trim: true, maxlength: 30 },
    college: { type: String, default: "", trim: true, maxlength: 120 },
    branch: { type: String, default: "", trim: true, maxlength: 80 },
    year: { type: String, default: "", trim: true, maxlength: 10 },
    linkedin: { type: String, default: "", trim: true, maxlength: 200 },
    github: { type: String, default: "", trim: true, maxlength: 200 },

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