import { useState, useEffect, useCallback } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { FaArrowLeft } from "react-icons/fa";
import { motion, AnimatePresence } from "framer-motion";
import axios from "axios";

import VoiceRecorder from "../components/VoiceRecorder";
import ChatWindow from "../components/ChatWindow";
import { LogoMark } from "../components/Logo";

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
  const [startIndex] = useState(() => Math.max(currentQuestion - 1, 0)); // 0-based question to resume at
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

  
  return (
    <div className="min-h-screen overflow-hidden">
      <div className="mx-auto max-w-[1800px] p-4 sm:p-6 h-screen flex flex-col justify-between">
        
        {/* ================= HEADER ================= */}
        <div className="flex justify-between items-center mb-5 flex-shrink-0">
          <div className="flex min-w-0 items-center gap-3">
            <LogoMark size={44} />
            <div className="min-w-0">
              <h1 className="truncate text-xl font-semibold tracking-tight text-white sm:text-2xl">
                {company} {interviewType} Interview
              </h1>
              <p className="mt-0.5 text-sm text-slate-500">
                {difficulty} · {questionCount} questions · {mode === "voice" ? "Voice" : "Text"}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-5">
            <span className="glass rounded-full px-4 py-1.5 font-mono text-base text-cyan-200" title="Elapsed time">{formatTime()}</span>
            <button
              onClick={() => setShowExitModal(true)}
              className="flex items-center gap-2 px-4 py-2 rounded-xl text-slate-400 hover:bg-slate-900 hover:text-white transition text-sm font-medium"
            >
              <FaArrowLeft className="text-xs" />
              Exit
            </button>
          </div>
        </div>

        {/* ================= MAIN LAYOUT ================= */}
        <div className={`flex-1 min-h-0 grid grid-cols-1 gap-6 h-0 ${mode === "voice" ? "lg:grid-cols-[320px_1fr]" : "max-w-4xl w-full mx-auto"}`}>
          {/* Voice controls only when answering by voice */}
          {mode === "voice" && (
            <div className="overflow-y-auto min-h-0">
              <VoiceRecorder onTranscript={handleVoiceTranscript} isAnalyzing={isAnalyzing} />
            </div>
          )}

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
              startIndex={startIndex}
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
            <motion.div initial={{ scale: 0.9, opacity: 0, y: 20 }} animate={{ scale: 1, opacity: 1, y: 0 }} exit={{ scale: 0.95, opacity: 0, y: 15 }} transition={{ duration: 0.2, ease: "easeOut" }} className="w-full max-w-md glass rounded-3xl p-8">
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