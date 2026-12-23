import { Planet } from "../components/Logo";
import { motion, AnimatePresence } from "framer-motion";
import { useLocation, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { FaArrowLeft, FaCheck } from "react-icons/fa";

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
    "Studying how the company interviews...",
    "Choosing topics for your level...",
    "Writing your questions...",
    "Setting up your scoring...",
    "Ordering questions easy to hard...",
    "Your interviewer is ready",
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
        navigate("/interview", { state, replace: true }); // replace: Back from the interview must not replay this screen and reset progress
      }
    }, 800 + Math.random() * 900);

    return () => clearTimeout(finish);
  }, [currentStep, cancelLoading, navigate, state]);

  const details = [["Company", company], ["Round", interviewType], ["Difficulty", difficulty], ["Questions", questions], ["Mode", mode === "voice" ? "Voice" : "Text"]];

  return (
    <div className="relative flex min-h-screen items-center justify-center px-5 py-20">
      <button
        onClick={() => setShowExitModal(true)}
        disabled={currentStep === steps.length - 1}
        className={`glass absolute left-4 top-4 z-20 flex items-center gap-2 rounded-xl px-4 py-2 text-sm text-slate-300 transition sm:left-8 sm:top-8 ${currentStep === steps.length - 1 ? "cursor-not-allowed opacity-40" : "hover:text-white"}`}
      >
        <FaArrowLeft /> Cancel
      </button>

      <div className="grid w-full max-w-5xl items-center gap-6 lg:grid-cols-[1.2fr_1fr]">
        <div className="glass flex flex-col items-center rounded-3xl p-8 text-center sm:p-10">
          <div style={{ animation: "floaty 5s ease-in-out infinite" }}><Planet size={window.innerWidth < 640 ? 240 : 320} /></div>
          <h1 className="mt-2 text-3xl font-bold text-white sm:text-4xl">Building your <span className="text-shimmer">interview</span></h1>
          <AnimatePresence mode="wait">
            <motion.p key={steps[currentStep]} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }} className="mt-3 h-6 text-cyan-300">{steps[currentStep]}</motion.p>
          </AnimatePresence>
          <div className="mt-8 w-full">
            <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-800">
              <motion.div animate={{ width: `${progressPoints[currentStep]}%` }} transition={{ duration: 0.7 }} className="h-full rounded-full bg-gradient-to-r from-cyan-300 via-sky-400 to-violet-400" />
            </div>
            <p className="mt-2 text-right text-sm font-semibold text-cyan-300">{progressPoints[currentStep]}%</p>
          </div>
        </div>

        <div className="space-y-6">
          <div className="glass rounded-3xl p-6">
            <h2 className="mb-4 text-lg font-semibold text-white">Your interview</h2>
            <div className="space-y-3">
              {details.map(([k, v]) => (
                <div key={k} className="flex justify-between text-sm"><span className="text-slate-400">{k}</span><span className="font-medium text-white">{v}</span></div>
              ))}
            </div>
          </div>
          <div className="glass rounded-3xl p-6">
            <h2 className="mb-4 text-lg font-semibold text-white">Progress</h2>
            <div className="space-y-3">
              {steps.map((step, index) => (
                <div key={step} className="flex items-center gap-3 text-sm">
                  <span className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[10px] ${index < currentStep ? "bg-emerald-400/20 text-emerald-300" : index === currentStep ? "bg-cyan-400/20 text-cyan-300" : "bg-slate-800 text-slate-600"}`}>
                    {index < currentStep ? <FaCheck /> : index === currentStep ? <motion.span animate={{ scale: [1, 1.5, 1] }} transition={{ repeat: Infinity, duration: 1 }} className="h-2 w-2 rounded-full bg-cyan-300" /> : null}
                  </span>
                  <span className={index <= currentStep ? "text-slate-200" : "text-slate-600"}>{step}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {showExitModal && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50">
            <motion.div initial={{ scale: 0.9, opacity: 0, y: 20 }} animate={{ scale: 1, opacity: 1, y: 0 }} exit={{ scale: 0.95, opacity: 0, y: 15 }} className="w-[92vw] max-w-[420px] glass rounded-3xl p-8">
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