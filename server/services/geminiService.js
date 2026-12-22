import { GoogleGenerativeAI } from "@google/generative-ai";

// ============================================
// Core Model Configurator
// ============================================
const getModel = (schema = null) => {
  // Conditionally restrict configuration logging signatures to development environments
  if (process.env.NODE_ENV === "development") {
    console.log(
      "Gemini Key Status:",
      process.env.GEMINI_API_KEY ? "KEY READY" : "NOT FOUND"
    );
  }

  const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
  
  // Support declarative dynamic swapping of models via environment overrides
  const config = {
    model: process.env.GEMINI_MODEL || "gemini-2.5-flash", 
  };

  if (process.env.NODE_ENV === "development") {
    console.log(`Using Gemini model configuration vector: ${config.model}`);
  }

  if (schema) {
    config.generationConfig = {
      responseMimeType: "application/json",
      responseSchema: schema,
    };
  }

  return genAI.getGenerativeModel(config);
};

// Tests swap this out so no real Gemini calls are made.
export const transport = { getModel };

// ============================================
// Fortified Advanced Exponential Retry Engine
// ============================================
const generateWithRetry = async (targetModel, promptString, executionRetries = 5) => {
  let lastEncounteredError;

  for (let currentAttempt = 0; currentAttempt < executionRetries; currentAttempt++) {
    try {
      return await targetModel.generateContent(promptString);
    } catch (apiError) {
      lastEncounteredError = apiError;

      // Handle throttling (429) or temporary unavailability (503)
      if (apiError.status === 429 || apiError.status === 503) {
        let calculatedWaitTime = 3000 * Math.pow(2, currentAttempt); 
        
        if (apiError.errorDetails && Array.isArray(apiError.errorDetails)) {
          for (let elementIndex = 0; elementIndex < apiError.errorDetails.length; elementIndex++) {
            const currentItem = apiError.errorDetails[elementIndex];
            if (currentItem && currentItem["@type"] && currentItem["@type"].includes("RetryInfo") && currentItem.retryDelay) {
              const parsedSeconds = parseInt(currentItem.retryDelay);
              if (!isNaN(parsedSeconds)) {
                calculatedWaitTime = (parsedSeconds + 1) * 1000;
              }
              break;
            }
          }
        }

        if (process.env.NODE_ENV === "development") {
          console.log(
            `Gemini Throttled. Waiting ${(calculatedWaitTime / 1000).toFixed(1)}s. Retry ${currentAttempt + 1}/${executionRetries}...`
          );
        }

        await new Promise((completeDelay) => setTimeout(completeDelay, calculatedWaitTime));
        continue;
      }

      throw apiError;
    }
  }

  throw lastEncounteredError;
};

// ============================================
// Resilient Gemini Execution Engine
// ============================================
const executeWithTimeoutAndRetry = async (
  targetModel,
  promptString,
  maxAttempts = 3
) => {
  let lastError;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    let timeoutId;

    try {
      if (process.env.NODE_ENV === "development") {
        console.log(
          `🤖 Gemini execution attempt ${attempt}/${maxAttempts}`
        );
      }

      const timeoutPromise = new Promise((_, reject) => {
        timeoutId = setTimeout(() => {
          reject(
            new Error(
              `Gemini request timed out after 60 seconds. Attempt ${attempt}/${maxAttempts}.`
            )
          );
        }, 60000);
      });

      const result = await Promise.race([
        generateWithRetry(targetModel, promptString, 3),
        timeoutPromise,
      ]);

      clearTimeout(timeoutId);

      return result;
    } catch (error) {
      clearTimeout(timeoutId);

      lastError = error;

      console.error(
        `⚠️ Gemini attempt ${attempt}/${maxAttempts} failed:`,
        error.message
      );

      if (attempt < maxAttempts) {
        const retryDelay = attempt * 2000;

        if (process.env.NODE_ENV === "development") {
          console.log(
            `🔄 Retrying Gemini in ${retryDelay / 1000} seconds...`
          );
        }

        await new Promise((resolve) =>
          setTimeout(resolve, retryDelay)
        );
      }
    }
  }

  console.error(
    "💥 Gemini failed after all recovery attempts:",
    lastError?.message
  );

  throw new Error(
    "AI analysis is temporarily taking longer than expected. Please retry your answer."
  );
};

// ============================================
// 1. Generate Interview Questions
// ============================================
// Concrete guidance so each option the user picks produces visibly different questions
const COMPANY_STYLE = {
  Amazon: "Amazon: ownership, customer obsession, bias for action, scalability and cost-aware design (Leadership Principles).",
  Google: "Google: algorithmic depth, clean problem solving, large-scale distributed systems, data-driven reasoning.",
  Microsoft: "Microsoft: strong fundamentals, collaboration, product thinking, cloud (Azure) and enterprise-scale software.",
  Meta: "Meta: move fast, impact at scale, product-minded engineering, social graph and feed-style systems.",
  Apple: "Apple: craftsmanship, attention to detail, performance and privacy, tight hardware/software integration.",
};
const TYPE_GUIDE = {
  Technical: "ONLY technical questions: data structures and algorithms, coding, system design, debugging and core CS. No behavioral questions.",
  HR: "ONLY behavioral and HR questions (STAR style): teamwork, conflict, failure, leadership, motivation, culture fit. No coding or system design.",
  Mixed: "A balanced mix: about half technical (coding, design, CS) and half behavioral, alternating between them.",
  "Resume Based": "Grounded in the candidate's own background.",
};
const DIFFICULTY_GUIDE = {
  Easy: "Easy: entry-level / fresher. Fundamentals, short answers, no tricky edge cases.",
  Medium: "Medium: 2-4 years experience. Applied problems, trade-offs, some edge cases.",
  Hard: "Hard: senior level. Deep trade-offs, scale, failure modes, ambiguous requirements, follow-up depth.",
};
export const COMPANIES = Object.keys(COMPANY_STYLE);
export const INTERVIEW_TYPES = Object.keys(TYPE_GUIDE);
export const DIFFICULTIES = Object.keys(DIFFICULTY_GUIDE);
const guidance = (company, type, difficulty) => `
Company style: ${COMPANY_STYLE[company] || company}
Round type: ${TYPE_GUIDE[type] || type}
Difficulty: ${DIFFICULTY_GUIDE[difficulty] || difficulty}`;

export const generateQuestions = async (
  company,
  interviewType,
  difficulty,
  questionCount,
  resumeText = "",
  resumeBased = false
) => {
  try {
    const questionSchema = {
      type: "array",
      description: `List containing exactly ${questionCount} software engineering interview question strings.`,
      items: {
        type: "string",
      },
    };

    const modelInstance = transport.getModel(questionSchema);

    // Strict slice boundaries protecting tokens from overflow leaks
    const safeResumeText = resumeText ? String(resumeText).slice(0, 12000) : "";
    let promptText;

    if (resumeBased && safeResumeText.trim()) {
      promptText = `
You are a senior ${company} software engineering interviewer.
The candidate's resume is provided below.

Resume:
${safeResumeText}

Generate exactly ${questionCount} UNIQUE interview questions.
Do not repeat topics.
Questions must progressively increase in difficulty.
Avoid generic questions.
Each question must be concise.

Distribution Matrix:
- 60% questions based directly on the candidate's resume (projects, tech stacks, experience).
- 20% company-specific questions tailored for architectural patterns used at ${company}.
- 20% core computer science questions (fundamentals, data structures, algorithms, or system design).

Include elements targeting:
- Specific projects mentioned in the resume.
- Core technologies, frameworks, and programming languages listed.
- Behavioral questions matching the company culture.
- One appropriate system design question if applicable to the seniority level.

${guidance(company, "Resume Based", difficulty)}

Return ONLY a JSON array of strings.
`;
    } else {
      promptText = `
You are a senior ${company} software engineering interviewer.

Generate exactly ${questionCount} UNIQUE interview questions.
Do not repeat topics.
Questions must progressively increase in difficulty.
Avoid generic questions.
Each question must be concise.

${guidance(company, interviewType, difficulty)}

Every question must clearly fit the company style, round type and difficulty above.

Return ONLY a JSON array of strings.
`;
    }

    const requestResult = await executeWithTimeoutAndRetry(modelInstance, promptText);
    const parsedQuestions = JSON.parse(requestResult.response.text());

    if (!Array.isArray(parsedQuestions)) {
      throw new Error("Gemini payload validation failed.");
    }

    if (parsedQuestions.length !== questionCount) {
      throw new Error(
        `Expected ${questionCount} questions but received ${parsedQuestions.length}.`
      );
    }

    return parsedQuestions;
  } catch (errorContext) {
    console.error("Gemini Question Core Processing Failure:", errorContext.message);
    throw new Error(errorContext.message || "Question Generation Failed");
  }
};

// ============================================
// 2. Evaluate Candidate Answer
// ============================================
export const evaluateAnswer = async (targetQuestion, candidateAnswer) => {
  try {
    const evaluationSchema = {
      type: "object",
      properties: {
        score: {
          type: "integer"
        },
        technical: {
          type: "integer"
        },
        communication: {
          type: "integer"
        },
        confidence: {
          type: "integer"
        },
        problemSolving: {
          type: "integer"
        },
        feedback: {
          type: "string"
        },
        strengths: {
          type: "array",
          items: {
            type: "string"
          }
        },
        improvements: {
          type: "array",
          items: {
            type: "string"
          }
        }
      },
      required: [
        "score",
        "technical",
        "communication",
        "confidence",
        "problemSolving",
        "feedback",
        "strengths",
        "improvements"
      ]
    };

    const modelInstance = transport.getModel(evaluationSchema);

    const promptText = `
You are a senior software engineering interviewer.

Evaluate the candidate exactly like a FAANG interviewer.

Question:
"${targetQuestion}"

Candidate Answer:
"${candidateAnswer}"

Return valid JSON.

Score each category from 0-100.

technical:
Accuracy of technical knowledge.

communication:
Clarity, explanation and structure.

confidence:
Confidence and fluency while answering.

problemSolving:
Logical thinking, edge cases and reasoning.

score:
Overall weighted score.

feedback:
Write 3-5 sentences explaining the evaluation.

strengths:
List strengths.

improvements:
List improvements.

Return ONLY JSON.
`;

    const requestResult = await executeWithTimeoutAndRetry(modelInstance, promptText);
    const parsedResult = JSON.parse(requestResult.response.text());

    if (parsedResult) {
      // Enforce Dynamic Fallback Array Type Safety
      parsedResult.strengths ??= [];
      parsedResult.improvements ??= [];

      // Grade validation clamping bounds enforcement
      if (typeof parsedResult.score === "number") {
        parsedResult.score = Math.max(0, Math.min(100, parsedResult.score));
      }
    }

    return parsedResult;
  } catch (errorContext) {
    console.error("Gemini Evaluation Processing Failure:", errorContext.message);
    throw new Error(errorContext.message || "Evaluation Failed");
  }
};

// ============================================
// 3. Analyze Resume
// ============================================
export const analyzeResume = async (rawResumeText) => {
  try {
    const resumeSchema = {
      type: "object",
      properties: {
        atsScore: { type: "integer", description: "ATS compatibility score between 0 and 100" },
        summary: { type: "string", description: "Short professional overview of the candidate based on text tokens." },
        strengths: { type: "array", items: { type: "string" } },
        missingSkills: { type: "array", items: { type: "string" } },
        recommendations: { type: "array", items: { type: "string" } },
        projectsCount: { type: "integer", description: "Total count of distinct engineering projects detected." },
        certsCount: { type: "integer", description: "Total count of distinct industrial certifications detected." },
        experienceLevel: { type: "string", description: "Calculated career stage. Must be either 'Fresher', 'Junior', 'Mid-Level', or 'Senior'." },
        keywordsFound: { type: "array", items: { type: "string" }, description: "Important industry keywords discovered in text." },
        missingKeywords: { type: "array", items: { type: "string" }, description: "Vital target keywords currently omitted." },
        targetRoles: { type: "array", items: { type: "string" }, description: "Job profiles the candidate is matching towards." },
        companyMatch: {
          type: "object",
          properties: {
            Amazon: { type: "integer" },
            Google: { type: "integer" },
            Microsoft: { type: "integer" },
            Adobe: { type: "integer" }
          },
          required: ["Amazon", "Google", "Microsoft", "Adobe"]
        }
      },
      required: [
        "atsScore", 
        "summary", 
        "strengths", 
        "missingSkills", 
        "recommendations", 
        "projectsCount", 
        "certsCount", 
        "experienceLevel", 
        "keywordsFound", 
        "missingKeywords", 
        "targetRoles",
        "companyMatch"
      ],
    };

    const modelInstance = transport.getModel(resumeSchema);
    const safeResumeText = rawResumeText ? String(rawResumeText).slice(0, 12000) : "";

    const promptText = `
You are an expert ATS Resume Reviewer and Senior Technical Recruiter.
Analyze the provided resume thoroughly and map the data directly into the requested JSON schema structural bounds.

If this document is NOT a resume (payment receipt, hall ticket, invoice, marksheet, certificate, bank statement, ticket, fee receipt, etc.), then return the exact schema structure with zero weights, flag the experience level as 'Fresher', and output an informative breakdown inside the summary declaring: "Uploaded document is not a resume."

Resume:
${safeResumeText}
`;

    const requestResult = await executeWithTimeoutAndRetry(modelInstance, promptText);
    const parsedResult = JSON.parse(requestResult.response.text());

    if (parsedResult) {
      // Enforce Dynamic Fallback Array Type Safety
      parsedResult.strengths ??= [];
      parsedResult.missingSkills ??= [];
      parsedResult.recommendations ??= [];
      parsedResult.keywordsFound ??= [];
      parsedResult.missingKeywords ??= [];
      parsedResult.targetRoles ??= [];

      // Grade validation clamping bounds enforcement
      if (typeof parsedResult.atsScore === "number") {
        parsedResult.atsScore = Math.max(0, Math.min(100, parsedResult.atsScore));
      }

      if (parsedResult.companyMatch && typeof parsedResult.companyMatch === "object") {
        Object.keys(parsedResult.companyMatch).forEach((company) => {
          if (typeof parsedResult.companyMatch[company] === "number") {
            parsedResult.companyMatch[company] = Math.max(0, Math.min(100, parsedResult.companyMatch[company]));
          } else {
            parsedResult.companyMatch[company] = 0;
          }
        });
      }
    }

    return parsedResult;
  } catch (errorContext) {
    console.error("Gemini Resume Analysis Failure:", errorContext.message);
    throw new Error(errorContext.message || "Resume Analysis Failed");
  }
};