import mongoose from "mongoose";

const resumeSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    fileName: {
      type: String,
      default: "",
    },

    filePath: {
      type: String,
      required: true,
    },

    // Original PDF bytes, so "View PDF" survives Render's ephemeral disk
    fileData: {
      type: Buffer,
      select: false,
    },

    resumeText: {
      type: String,
      required: true,
    },

    atsScore: {
      type: Number,
      default: 0,
    },

    summary: {
      type: String,
      default: "",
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

    projectsCount: {
      type: Number,
      default: 0,
    },

    certsCount: {
      type: Number,
      default: 0,
    },

    experienceLevel: {
      type: String,
      default: "Fresher",
    },

    keywordsFound: [
      {
        type: String,
      },
    ],

    missingKeywords: [
      {
        type: String,
      },
    ],

    targetRoles: [
      {
        type: String,
      },
    ],

    companyMatch: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },

    uploadedAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

// Optimize lookup for historical profile iterations tracking loops
resumeSchema.index({
  user: 1,
  uploadedAt: -1,
});

const Resume = mongoose.model("Resume", resumeSchema);

export default Resume;