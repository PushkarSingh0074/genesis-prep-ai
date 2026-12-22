import mongoose from "mongoose";

const interviewSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    company: {
      type: String,
      required: true,
      trim: true,
    },

    interviewType: {
      type: String,
      required: true,
    },

    difficulty: {
      type: String,
      required: true,
    },

    mode: {
      type: String,
      enum: ["voice", "text"],
      required: true,
    },

    // Tracks question origin for dashboard history badge rendering
    resumeBased: {
      type: Boolean,
      default: false,
    },

    questions: [
      {
        question: {
          type: String,
          required: true,
        },
        answer: {
          type: String,
          default: "",
        },
        feedback: {
          type: String,
          default: "",
        },
        score: {
          type: Number,
          default: 0,
        },
        // Added sub-metrics per question
        technical: {
          type: Number,
          default: 0,
        },
        communication: {
          type: Number,
          default: 0,
        },
        confidence: {
          type: Number,
          default: 0,
        },
        problemSolving: {
          type: Number,
          default: 0,
        },
        strengths: [
          {
            type: String,
          },
        ],
        improvements: [
          {
            type: String,
          },
        ],
        // Measured in code from the voice answer (not AI scores). Null for typed answers.
        speech: { type: mongoose.Schema.Types.Mixed, default: null },
      },
    ],

    overallScore: {
      type: Number,
      default: 0,
    },

    // Added overall sub-metrics for dashboard analysis
    technical: {
      type: Number,
      default: 0,
    },
    communication: {
      type: Number,
      default: 0,
    },
    confidence: {
      type: Number,
      default: 0,
    },
    problemSolving: {
      type: Number,
      default: 0,
    },

    strengths: [
      {
        type: String,
      },
    ],

    improvements: [
      {
        type: String,
      },
    ],

    duration: {
      type: Number,
      default: 0,
    },

    // Summary of the per-answer speech measurements (voice mode only)
    speech: { type: mongoose.Schema.Types.Mixed, default: null },

    completed: {
      type: Boolean,
      default: false,
    },

    status: {
      type: String,
      enum: ["in-progress", "completed", "cancelled"],
      default: "in-progress",
    },

    interviewDate: {
      type: Date,
      default: Date.now,
    },

    // ✅ Cleaned up: Kept field but removed magic pre-save lifecycle dependencies
    questionCount: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);

const Interview = mongoose.model("Interview", interviewSchema);

export default Interview;