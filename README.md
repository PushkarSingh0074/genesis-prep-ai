# 🚀 Genesis Prep AI

> An AI-powered interview preparation platform that simulates real-world interviews, conducts voice and text-based interview sessions, and provides intelligent AI performance analysis.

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

- Google Gemini AI
- Gemini 2.5 Flash

## Database

- MongoDB Atlas

## Deployment

- Render Web Service
- Render Static Site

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
├── README.md
└── .gitignore
```

---

# ⚙️ Installation and Setup

## 1. Clone the Repository

```bash
git clone https://github.com/Pushkar3260/genesis-prep-ai.git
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
```

Create a `.env` file inside the `client` directory.

```env
VITE_API_URL=your_backend_api_url
```

> Never commit `.env` files or API keys to a public repository.

## 5. Start the Backend

```bash
cd server
npm run dev
```

## 6. Start the Frontend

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

- Resume-based interview generation
- Job description analysis
- Coding interview environment
- Real-time AI follow-up questions
- Advanced speech analysis
- Interview video analysis
- Company-specific interview datasets
- AI-generated personalized study plans
- Recruiter interview simulation
- Interview performance comparison charts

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