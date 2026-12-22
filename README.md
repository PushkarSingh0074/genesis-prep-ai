# 🚀 Genesis Prep AI

> An AI-powered interview preparation platform that simulates real-world interviews, conducts voice and text-based interview sessions, and provides intelligent AI performance analysis.

**Live app:** https://genesis-prep-ai-2.onrender.com (API: https://genesis-prep-ai-1.onrender.com). The free Render server sleeps when idle, so the first load can take about a minute.

## 🌟 Overview

Genesis Prep AI is a full-stack AI interview preparation platform designed to help candidates practice and improve their interview skills.

The platform uses Google Gemini AI to dynamically generate interview questions and evaluate candidate responses. Users can conduct realistic voice or text interviews and receive detailed AI-generated performance reports.

## ✨ Key Features

### 🤖 AI-Powered Interviews

- Dynamic AI interview question generation
- Company-specific interview preparation
- Technical and mixed interview tracks
- Multiple difficulty levels
- AI-powered response evaluation

### 🎙️ Voice Interview Mode

- Interactive voice-based interviews
- Browser speech recognition
- AI interviewer voice responses
- Live transcript preview
- Interview progress tracking

### 🗣️ Speech Measurements (voice mode)

Counted in code from the transcript and timing, shown separately from the AI scores:

- Words per minute
- Filler words (for example "basically", "you know"; browsers often drop "um" and "uh" before we see the text)
- Pauses of 1.5 seconds or more

### 📄 Resume Features

- PDF resume upload with an ATS score, skills gaps and recommendations
- Resume-based interview rounds built from your own resume

### ⌨️ Text Interview Mode

- Text-based AI interviews
- Dynamic interview questions
- Structured answer submission
- AI response analysis

### 📊 AI Performance Analysis

After every interview, Genesis Prep AI generates a detailed performance report including:

- Overall Interview Score
- Technical Performance
- Communication Skills
- Confidence
- Problem Solving
- Candidate Strengths
- Areas for Improvement
- AI Hiring Verdict

### 📈 Smart Dashboard

The dashboard tracks:

- Interviews Taken
- Average Interview Score
- Best Score
- Current Practice Streak
- Recent Interview Sessions
- AI Coach Recommendations
- Interview Readiness Score

### 🔐 Secure Authentication

- User Registration
- Secure Login
- Password Hashing with bcrypt
- JWT Authentication
- Protected User Sessions
- Per-user rate limits and daily caps on AI-backed actions, input length limits, and allowed-list checks on interview settings
- Answers and resume text are treated as untrusted data in AI prompts; scores are clamped and the overall score is calculated in code

---

# 🖥️ Application Preview

## Landing Page

![Genesis Prep AI Landing Page](screenshots/landing.png)

## Login Page

![Genesis Prep AI Login](screenshots/login.png)

## AI Interview Dashboard

![Genesis Prep AI Dashboard](screenshots/dashboard.png)

## Choose Interview Mode

![Interview Mode Selection](screenshots/interview-mode.png)

## Live AI Voice Interview

![Live AI Interview](screenshots/live-interview.png)

## AI Interview Performance Report

![AI Interview Results](screenshots/results.png)

---

# 🧠 How Genesis Prep AI Works

1. User creates an account or logs in.
2. User starts a new AI interview.
3. Interview preferences are selected.
4. Candidate chooses Voice or Text Interview Mode.
5. Gemini AI generates interview questions.
6. Candidate submits answers using voice or text.
7. AI analyzes interview responses.
8. A detailed performance report is generated.
9. Interview history and scores are stored in MongoDB.
10. Dashboard updates the candidate's progress.

---

# 🏗️ System Architecture

```text
User
 │
 ▼
React + Vite Frontend
 │
 │ REST API
 ▼
Node.js + Express Backend
 │
 ├──────────────► Gemini AI
 │                 │
 │                 ▼
 │          Question Generation
 │          Response Evaluation
 │          Performance Analysis
 │
 ▼
MongoDB Atlas
 │
 ▼
User Data
Interview Sessions
Performance Reports
```

---

# 🛠️ Tech Stack

## Frontend

- React.js
- Vite
- Tailwind CSS
- Framer Motion
- Axios
- React Router
- React Hot Toast
- React Icons
- Web Speech API

## Backend

- Node.js
- Express.js
- MongoDB
- Mongoose
- JSON Web Token
- bcrypt.js
- dotenv
- CORS

## Artificial Intelligence

- Google Gemini AI (`gemini-3.5-flash-lite`; `gemini-2.5-flash` is deprecated and Google now routes it to this model) through the `@google/genai` SDK

## Database

- MongoDB Atlas

## Deployment

- Render Web Service
- Render Static Site

## Grader Evaluation

- `server/eval` holds 40 question-answer pairs and a script that grades them 3 times with Gemini to measure how stable the scores are and how well they agree with reference scores
- **34 of the 40 reference scores were written by an AI, not a human.** Only 6 behavioral rows were scored by the project owner (see the `scored_by` column), so agreement with them is weak evidence until a human expert scores the technical rows
- 12 extra answer pairs (clean vs the same answer with a prompt injection added) measure injection resistance without needing human scores
- Details and current numbers: `PROGRESS.md`

## Testing

- Node's built-in test runner, supertest, an in-memory MongoDB and a mocked Gemini
- GitHub Actions runs the tests on every push and pull request

## Version Control

- Git
- GitHub

---

# 📂 Project Structure

```text
AIInterviewPlatform
│
├── client
│   ├── src
│   │   ├── assets
│   │   ├── components
│   │   ├── context
│   │   ├── hooks
│   │   ├── layouts
│   │   ├── pages
│   │   ├── routes
│   │   ├── services
│   │   ├── styles
│   │   └── utils
│   │
│   ├── package.json
│   └── vite.config.js
│
├── server
│   ├── config
│   ├── controllers
│   ├── middleware
│   ├── models
│   ├── routes
│   ├── services
│   ├── test
│   ├── eval
│   ├── server.js
│   └── package.json
│
├── screenshots
│   ├── dashboard.png
│   ├── interview-mode.png
│   ├── landing.png
│   ├── live-interview.png
│   ├── login.png
│   └── results.png
│
├── .github/workflows
├── PROGRESS.md
├── README.md
└── .gitignore
```

---

# ⚙️ Installation and Setup

## 1. Clone the Repository

```bash
git clone https://github.com/PushkarSingh0074/genesis-prep-ai.git
cd genesis-prep-ai
```

## 2. Install Frontend Dependencies

```bash
cd client
npm install
```

## 3. Install Backend Dependencies

```bash
cd ../server
npm install
```

## 4. Configure Environment Variables

Create a `.env` file inside the `server` directory.

```env
PORT=5000
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
GEMINI_API_KEY=your_gemini_api_key
# optional: override the model (default gemini-3.5-flash-lite)
# GEMINI_MODEL=gemini-3.5-flash-lite
```

Create a `.env` file inside the `client` directory.

```env
VITE_API_URL=your_backend_api_url
```

> Never commit `.env` files or API keys to a public repository.

## 5. Run the Tests (optional)

```bash
cd server
npm test
```

The first run downloads a MongoDB binary for the in-memory database.

## 6. Start the Backend

```bash
cd server
npm run dev
```

## 7. Start the Frontend

Open another terminal.

```bash
cd client
npm run dev
```

---

# 🔐 Environment Security

Sensitive configuration is stored using environment variables.

Protected values include:

- MongoDB connection credentials
- JWT signing secret
- Gemini API key

These values should never be committed to a public repository.

---

# 🚀 Deployment Architecture

```text
React + Vite Frontend
        │
        ▼
Render Static Site
        │
        │ HTTPS REST API
        ▼
Node.js + Express Backend
        │
        ├────────► Gemini AI
        │
        ▼
MongoDB Atlas
```

---

# 🎯 Project Objective

The primary objective of Genesis Prep AI is to provide students and job candidates with an intelligent interview practice environment.

Instead of relying on static interview question lists, Genesis Prep AI creates an interactive experience where AI dynamically conducts interviews and evaluates candidate performance.

---

# 🔮 Future Improvements

- Job description analysis
- Coding interview environment
- Real-time AI follow-up questions
- Deeper speech analysis (tone, clarity)
- Interview video analysis
- Company-specific interview datasets
- AI-generated personalized study plans
- Recruiter interview simulation

---

# 👨‍💻 Developer

**Pushkar Singh**

Computer Science and Engineering — Data Science

Full Stack Developer | AI & Machine Learning Enthusiast

---

# ⭐ Support

If you found Genesis Prep AI useful or interesting, consider giving the repository a ⭐.

---

## 🚀 Genesis Prep AI

**Practice. Analyze. Improve. Get Hired.**