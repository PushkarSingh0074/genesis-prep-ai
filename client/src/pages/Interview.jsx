import { useState, useEffect, useCallback } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { FaCircle, FaArrowLeft } from "react-icons/fa";
import { motion, AnimatePresence } from "framer-motion";
import axios from "axios";

import VoiceRecorder from "../components/VoiceRecorder";
import ChatWindow from "../components/ChatWindow";

function Interview() {
  const location = useLocation();
  const navigate = useNavigate();

  // Hydrate state directly from localStorage fallback to secure context against hard refreshes
  const getInitialState = () => {
    // A fresh navigation always wins; the cache is only for hard refreshes mid-interview
    if (location.state && Object.keys(location.state).length > 0) return location.state;
    const cached = localStorage.getItem("active_interview_session");
    if (cached) {
      try {
        return JSON.parse(cached);
      } catch (e) {
        console.error("Session restoration token mismatch:", e);
      }
    }
    return location.state || {};
  };

  const sessionState = getInitialState();

  const {
    mode = "voice",
    company = "Amazon",
    difficulty = "Medium",
    questions: questionCount = 10,
    interviewType = "Technical",
    interview = null,
  } = sessionState;

  // No interview to run (direct visit, cleared cache): go back instead of a blank 'Preparing...' screen
  useEffect(() => {
    if (!interview?._id) navigate("/interview-options", { replace: true });
  }, [interview, navigate]);

  const [voiceMessage, setVoiceMessage] = useState("");
  const [currentQuestion, setCurrentQuestion] = useState(() => {
    return parseInt(localStorage.getItem("active_interview_current_question") || "1", 10);
  });
  const [seconds, setSeconds] = useState(() => {
    return parseInt(localStorage.getItem("active_interview_elapsed_seconds") || "0", 10);
  });
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [showExitModal, setShowExitModal] = useState(false);

  // Cache baseline parameters to local storage on initial mount
  useEffect(() => {
    if (location.state && Object.keys(location.state).length > 0) {
      localStorage.setItem("active_interview_session", JSON.stringify(location.state));
    }
  }, [location.state]);

  // Sync structural counter updates downstream to the persistent layer
  useEffect(() => {
    localStorage.setItem("active_interview_current_question", currentQuestion.toString());
  }, [currentQuestion]);

  useEffect(() => {
    localStorage.setItem("active_interview_elapsed_seconds", seconds.toString());
  }, [seconds]);

  // Suspends operational increments whenever active modal dialog grids block view focus
  useEffect(() => {
    if (showExitModal) return;

    const timer = setInterval(() => {
      setSeconds((prev) => prev + 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [showExitModal]);

  const handleVoiceTranscript = useCallback((text) => {
    setVoiceMessage(text);
  }, []);

  const formatTime = () => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  };

  const flushSessionCache = () => {
    localStorage.removeItem("active_interview_session");
    localStorage.removeItem("active_interview_current_question");
    localStorage.removeItem("active_interview_elapsed_seconds");
  };

  // ✅ Fix 4, 5, & 6: Cleaned out redundant handlers. Consolidated into a unified, syntax-correct, param-mapped cancel endpoint.
  const handleAbortInterview = async () => {
    try {
      const token = localStorage.getItem("token");
      if (interview?._id && token) {
        await axios.patch(
          `${import.meta.env.VITE_API_URL}/api/interview/${interview._id}/cancel`,
          {},
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );
      }
    } catch (err) {
      console.error("Failed to sync session cancellation status:", err.message);
    } finally {
      flushSessionCache();
      setShowExitModal(false);
      navigate("/interview-options");
    }
  };

  const progress = Math.min((currentQuestion / questionCount) * 100, 100);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-black overflow-hidden">
      <div className="mx-auto max-w-[1800px] p-6 h-screen flex flex-col justify-between">
        
        {/* ================= HEADER ================= */}
        <div className="flex justify-between items-center mb-6 flex-shrink-0">
          <div>
            <div className="flex flex-col items-start gap-1">
              <h1 className="text-3xl font-bold text-white">
                {company} {interviewType} Interview
              </h1>
              <div className="inline-flex items-center gap-2 rounded-full bg-emerald-500/10 px-3 py-1 border border-emerald-500/30">
                <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
                <span className="text-[10px] font-bold tracking-wider text-emerald-400 uppercase">
                  LIVE INTERVIEW
                </span>
              </div>
            </div>
            <p className="mt-2 text-sm text-gray-400">
              {difficulty} • {questionCount} Questions • {" "}
              {mode === "voice" ? "Voice Interview" : "Text Interview"}
            </p>
          </div>

          <div className="flex items-center gap-4">
            <div className="min-w-[150px] rounded-xl border border-slate-800 bg-slate-900/60 backdrop-blur px-5 py-2">
              <p className="text-xs text-gray-400">AI Status</p>
              <div className="mt-1 flex items-center gap-2">
                <FaCircle className={`text-[10px] animate-pulse ${isAnalyzing ? "text-yellow-400" : "text-emerald-400"}`} />
                <span className={`text-sm font-semibold ${isAnalyzing ? "text-yellow-400" : "text-emerald-400"}`}>
                  {isAnalyzing ? "Analyzing..." : "Ready"}
                </span>
              </div>
            </div>

            <div className="min-w-[150px] rounded-xl border border-slate-800 bg-slate-900/60 backdrop-blur px-5 py-2">
              <p className="text-xs text-gray-400">Interview Time</p>
              <p className="mt-1 text-xl font-bold font-mono text-cyan-400">{formatTime()}</p>
            </div>

            <button
              onClick={() => setShowExitModal(true)}
              className="flex items-center gap-2 px-4 py-3 rounded-xl bg-slate-900/80 border border-slate-800 text-gray-400 hover:text-white hover:border-red-500/50 transition duration-200 text-sm font-medium h-full"
            >
              <FaArrowLeft className="text-xs" />
              Exit Interview
            </button>
          </div>
        </div>

        {/* ================= MAIN LAYOUT ================= */}
        <div className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-[340px_1fr] gap-6 h-0">
          {/* LEFT PANEL */}
          <div className="rounded-2xl border border-slate-800 bg-slate-900/40 backdrop-blur p-5 overflow-y-auto flex flex-col justify-between min-h-0">
            <div>
              {mode === "voice" && (
                <VoiceRecorder onTranscript={handleVoiceTranscript} isAnalyzing={isAnalyzing} />
              )}

              <div className="mt-4 rounded-xl border border-slate-800/80 bg-slate-950 p-4">
                <h3 className="mb-4 text-sm font-semibold text-white">Interview Details</h3>
                <div className="space-y-3">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-400">Company</span>
                    <span className="font-medium text-white">{company}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-400">Interview</span>
                    <span className="font-medium text-white">{interviewType}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-400">Difficulty</span>
                    <span className="font-medium text-white">{difficulty}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-400">Mode</span>
                    <span className="font-medium text-white capitalize">{mode}</span>
                  </div>
                  <div className="pt-2">
                    <div className="mb-2 flex justify-between">
                      <span className="text-xs text-gray-400">Progress</span>
                      <span className="text-xs text-white font-medium">
                        {currentQuestion} / {questionCount}
                      </span>
                    </div>
                    <div className="h-2 w-full rounded-full bg-slate-800 overflow-hidden">
                      <div className="h-2 rounded-full bg-gradient-to-r from-cyan-500 to-blue-600 transition-all duration-500" style={{ width: `${progress}%` }} />
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-4 rounded-xl border border-slate-800/80 bg-slate-950 p-4">
                <h3 className="mb-3 text-sm font-semibold text-white">AI Engine</h3>
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-400">Model</span>
                    <span className="text-sm text-cyan-400 font-medium">Gemini 2.5</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-400">Speech</span>
                    <span className="text-sm text-green-400 font-medium">Browser voice</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-400">Evaluation</span>
                    <span className="text-sm text-yellow-400 font-medium">Live</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-400">Emotion AI</span>
                    <span className="text-sm text-purple-400 font-medium">Coming Soon</span>
                  </div>
                </div>
              </div>
            </div>
            <div className="mt-6 text-center border-t border-slate-800/60 pt-4 px-2">
              <p className="text-[11px] text-gray-500 leading-relaxed">
                AI Interview in Progress • Your responses are evaluated securely.
              </p>
            </div>
          </div>

          {/* CHAT PANEL */}
          <div className="flex min-h-0 flex-col overflow-hidden h-full">
            <ChatWindow
              interview={interview}
              mode={mode}
              company={company}
              interviewType={interviewType}
              difficulty={difficulty}
              voiceMessage={voiceMessage}
              setVoiceMessage={setVoiceMessage}
              onQuestionChange={setCurrentQuestion}
              setIsAnalyzing={setIsAnalyzing}
              duration={seconds}
              onComplete={flushSessionCache}
            />
          </div>
        </div>
      </div>

      {/* ================= EXIT CONFIRMATION MODAL ================= */}
      <AnimatePresence>
        {showExitModal && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <motion.div initial={{ scale: 0.9, opacity: 0, y: 20 }} animate={{ scale: 1, opacity: 1, y: 0 }} exit={{ scale: 0.95, opacity: 0, y: 15 }} transition={{ duration: 0.2, ease: "easeOut" }} className="w-full max-w-md rounded-3xl border border-slate-800 bg-slate-900 p-8 shadow-2xl">
              <h2 className="text-2xl font-bold text-white">Exit Interview?</h2>
              <p className="text-gray-400 mt-3 leading-relaxed text-sm">Your interview progress will be lost. Are you sure you want to exit?</p>
              <div className="flex justify-end gap-3 mt-8">
                <button onClick={() => setShowExitModal(false)} className="px-5 py-2.5 text-sm font-semibold rounded-xl bg-slate-800 hover:bg-slate-700 text-white transition duration-150">Stay Interviewing</button>
                {/* ✅ Trigger explicitly points to the correct structural call logic */}
                <button onClick={handleAbortInterview} className="px-5 py-2.5 text-sm font-semibold rounded-xl bg-red-600 hover:bg-red-500 text-white transition duration-150">Exit Interview</button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default Interview;