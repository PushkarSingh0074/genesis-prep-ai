import AICore from "../components/AICore/AICore";
import { motion, AnimatePresence } from "framer-motion";
import { useLocation, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { FaArrowLeft } from "react-icons/fa";

function InterviewLoading() {
  const navigate = useNavigate();
  const location = useLocation();

  const state = location.state || {};

  const {
    company = "Amazon",
    difficulty = "Medium",
    interviewType = "Technical",
    questions = 10,
    mode = "voice",
  } = state;

  const steps = [
    "Analyzing company interview patterns...",
    "Loading Gemini AI engine...",
    "Generating personalized questions...",
    "Preparing evaluation criteria...",
    "Optimizing interview flow...",
    "Initializing AI interviewer...",
  ];

  const progressPoints = [8, 22, 43, 67, 89, 100];
  const randomDelay = () => 700 + Math.random() * 1100;

  const [currentStep, setCurrentStep] = useState(0);
  const [showExitModal, setShowExitModal] = useState(false);
  const [cancelLoading, setCancelLoading] = useState(false);

  useEffect(() => {
    if (cancelLoading) return;

    if (currentStep < steps.length - 1) {
      const timer = setTimeout(() => {
        setCurrentStep((prev) => prev + 1);
      }, randomDelay());
      return () => clearTimeout(timer);
    }

    const finish = setTimeout(() => {
      if (!cancelLoading) {
        // New interview: drop any leftover progress from a previous one
        ["active_interview_session", "active_interview_current_question", "active_interview_elapsed_seconds"].forEach((k) => localStorage.removeItem(k));
        navigate("/interview", { state });
      }
    }, 800 + Math.random() * 900);

    return () => clearTimeout(finish);
  }, [currentStep, cancelLoading, navigate, state]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-black flex items-center justify-center px-8 relative">
      <div className="absolute top-8 left-8 z-20">
        <button
          onClick={() => setShowExitModal(true)}
          disabled={currentStep === steps.length - 1}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-900/70 border border-slate-700 text-gray-300 hover:text-white transition ${currentStep === steps.length - 1 ? "opacity-40 cursor-not-allowed" : "hover:border-cyan-500"}`}
        >
          <FaArrowLeft /> Cancel Setup
        </button>
      </div>

      <div className="w-full max-w-7xl grid lg:grid-cols-2 gap-8">
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-10 flex flex-col justify-center items-center">
          <AICore size={280} state="thinking" />
          <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }} className="text-4xl font-bold text-white mt-8">Genesis Prep AI</motion.h1>

          <AnimatePresence mode="wait">
            <motion.p key={steps[currentStep]} initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.35 }} className="text-cyan-400 mt-4 text-lg text-center">{steps[currentStep]}</motion.p>
          </AnimatePresence>

          <div className="w-full mt-10">
            <div className="w-full h-3 rounded-full bg-slate-800 overflow-hidden">
              <motion.div animate={{ width: `${progressPoints[currentStep]}%` }} transition={{ duration: 0.7 }} className="h-full rounded-full bg-gradient-to-r from-cyan-400 via-blue-500 to-purple-500" />
            </div>
            <div className="flex justify-between mt-3">
              <span className="text-gray-500 text-sm">AI Processing</span>
              <motion.span key={progressPoints[currentStep]} initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} className="text-cyan-400 font-semibold">{progressPoints[currentStep]}%</motion.span>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6">
            <h2 className="text-white text-xl font-semibold mb-6">Interview Details</h2>
            <div className="space-y-4">
              <div className="flex justify-between"><span className="text-gray-400">Company</span><span className="text-white font-medium">{company}</span></div>
              <div className="flex justify-between"><span className="text-gray-400">Interview Type</span><span className="text-white font-medium">{interviewType}</span></div>
              <div className="flex justify-between"><span className="text-gray-400">Difficulty</span><span className="text-white font-medium">{difficulty}</span></div>
              <div className="flex justify-between"><span className="text-gray-400">Questions</span><span className="text-white font-medium">{questions}</span></div>
              <div className="flex justify-between"><span className="text-gray-400">Mode</span><span className="text-white capitalize font-medium">{mode}</span></div>
            </div>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6">
            <h2 className="text-white text-xl font-semibold mb-6">AI Status</h2>
            <div className="space-y-4">
              {steps.map((step, index) => (
                <div key={step} className="flex justify-between items-center">
                  <span className={`text-sm transition-all duration-300 ${index < currentStep ? "text-emerald-400" : index === currentStep ? "text-cyan-400" : "text-gray-500"}`}>{step}</span>
                  {index < currentStep && <span className="text-emerald-400">●</span>}
                  {index === currentStep && <motion.span animate={{ scale: [1, 1.35, 1] }} transition={{ repeat: Infinity, duration: 1 }} className="text-cyan-400">●</motion.span>}
                  {index > currentStep && <span className="text-gray-600">○</span>}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {showExitModal && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50">
            <motion.div initial={{ scale: 0.9, opacity: 0, y: 20 }} animate={{ scale: 1, opacity: 1, y: 0 }} exit={{ scale: 0.95, opacity: 0, y: 15 }} className="w-[420px] rounded-3xl border border-slate-700 bg-slate-900 p-8">
              <h2 className="text-2xl font-bold text-white">Cancel Interview Setup?</h2>
              <p className="text-gray-400 mt-4 leading-7">Your configuration settings will be discarded.</p>
              <div className="flex justify-end gap-4 mt-8">
                <button onClick={() => setShowExitModal(false)} className="px-5 py-2 rounded-xl bg-slate-800 text-white hover:bg-slate-700">Continue</button>
                <button onClick={() => { setCancelLoading(true); navigate("/interview-options"); }} className="px-5 py-2 rounded-xl bg-red-600 text-white hover:bg-red-500">Exit</button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default InterviewLoading;