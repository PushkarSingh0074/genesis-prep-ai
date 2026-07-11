import { useState, useEffect, useMemo } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { motion } from "framer-motion";
import axios from "axios";
import toast, { Toaster } from "react-hot-toast";

import {
  FaAmazon,
  FaGoogle,
  FaMicrosoft,
  FaApple,
  FaRobot,
  FaBrain,
  FaUserTie,
  FaFileAlt,
  FaPlay,
  FaClock,
  FaCheckCircle,
  FaBolt,
  FaArrowLeft,
} from "react-icons/fa";

import { SiMeta } from "react-icons/si";

function InterviewOptions() {
  const navigate = useNavigate();
  const location = useLocation();

  const selectedMode = location.state?.mode || "voice";
  const { mode = selectedMode, company: initialCompany = "Amazon", difficulty: initialDiff = "Medium", questions: initialQuestions = 10, interviewType: initialType = "Technical" } = location.state || {};

  const [company, setCompany] = useState(initialCompany);
  const [difficulty, setDifficulty] = useState(initialDiff);
  const [questions, setQuestions] = useState(initialQuestions);
  const [interviewType, setInterviewType] = useState(initialType);

  const [resumeBased, setResumeBased] = useState(false);
  const [resumeText, setResumeText] = useState("");

  const companies = [
    { name: "Amazon", icon: FaAmazon, color: "text-orange-400" },
    { name: "Google", icon: FaGoogle, color: "text-red-400" },
    { name: "Microsoft", icon: FaMicrosoft, color: "text-blue-400" },
    { name: "Meta", icon: SiMeta, color: "text-blue-500" },
    { name: "Apple", icon: FaApple, color: "text-gray-200" },
  ];

  const interviewTypes = [
    { name: "Technical", icon: FaRobot, description: "DSA, System Design & Coding" },
    { name: "HR", icon: FaUserTie, description: "Behavioral & Personality" },
    { name: "Mixed", icon: FaBrain, description: "Technical + HR" },
    { name: "Resume Based", icon: FaFileAlt, description: "Questions from Resume" },
  ];

  const difficulties = ["Easy", "Medium", "Hard"];
  const questionOptions = [5, 10, 15, 20];

  useEffect(() => {
    if (interviewType === "Resume Based") {
      setResumeBased(true);
    } else {
      setResumeBased(false);
    }
  }, [interviewType]);

  useEffect(() => {
    const fetchResume = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) return;

        const res = await axios.get(`${import.meta.env.VITE_API_URL}/api/resume/latest`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        setResumeText(res.data?.resume?.resumeText || "");
      } catch (err) {
        console.log("No database resume found or schema mismatch. Checking fallback buffers.");
        const localFallback = localStorage.getItem("resumeText");
        if (localFallback) setResumeText(localFallback);
      }
    };

    fetchResume();
  }, []);

  const estimatedTime = useMemo(() => {
    switch (questions) {
      case 5: return "8 Minutes";
      case 10: return "15 Minutes";
      case 15: return "22 Minutes";
      default: return "30 Minutes";
    }
  }, [questions]);

  const startInterview = async () => {
    // ✅ Fix 8: Migrated to dynamic toast elements instead of primitive alerts
    if (resumeBased && !resumeText.trim()) {
      toast.error("Please upload and analyze your resume first on the profile dashboard before launching this segment.");
      return;
    }

    try {
      const token = localStorage.getItem("token");

      const response = await axios.post(
        `${import.meta.env.VITE_API_URL}/api/interview/create`,
        {
          company,
          interviewType,
          difficulty,
          questionCount: questions,
          mode,
          resumeBased,
          resumeText,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      navigate("/interview-loading", {
        state: {
          mode,
          company,
          difficulty,
          questions,
          interviewType,
          interview: response.data.interview,
        },
      });

    } catch (error) {
      console.error("Frontend Interview Creation Error:", error);
      // ✅ Fix 8: Formatted endpoint error cascades cleanly through toaster overlays
      toast.error(
        error.response?.data?.message || "Unable to create interview. Please check server logs."
      );
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-black overflow-hidden relative">
      {/* Toast Overlay Wrapper Injection */}
      <Toaster position="top-right" reverseOrder={false} />

      <div className="absolute top-8 left-8 z-20">
        <motion.button
          whileHover={{ scale: 1.05, x: -3 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => navigate("/interview-mode")}
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-900/70 backdrop-blur-md border border-slate-700 text-gray-300 hover:text-white hover:border-cyan-500 transition duration-200"
        >
          <FaArrowLeft /> Back
        </motion.button>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="overflow-y-auto p-8 pt-24 h-screen"
      >
        <div className="max-w-7xl mx-auto">
          <div className="flex justify-between items-start flex-wrap gap-6">
            <div>
              <motion.h1 initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2 }} className="text-5xl font-bold text-white">Prepare Your AI Interview</motion.h1>
              <motion.p initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.3 }} className="text-gray-400 mt-3 text-lg">Customize every aspect before starting your interview.</motion.p>
            </div>
            <motion.div whileHover={{ scale: 1.04 }} className="bg-slate-900 border border-slate-800 rounded-2xl p-5 min-w-[220px]">
              <div className="flex items-center gap-3">
                <FaClock className="text-cyan-400 text-2xl" />
                <div>
                  <p className="text-gray-400 text-sm">Estimated Duration</p>
                  <h2 className="text-white text-2xl font-bold font-mono">{estimatedTime}</h2>
                </div>
              </div>
            </motion.div>
          </div>

          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }} className="mt-10">
            <h2 className="text-white text-xl font-semibold mb-5">Selected Interview Mode</h2>
            <div className="rounded-2xl border border-cyan-500/40 bg-gradient-to-r from-cyan-500/10 to-blue-600/10 p-6 flex justify-between items-center">
              <div>
                <h3 className="text-2xl text-white font-bold">{mode === "voice" ? "🎤 Voice Interview" : "⌨️ Text Interview"}</h3>
                <p className="text-gray-400 mt-2">{mode === "voice" ? "Answer naturally using voice or text." : "Answer questions by typing."}</p>
              </div>
              <div className="text-6xl">{mode === "voice" ? "🎙️" : "⌨️"}</div>
            </div>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }} className="mt-12">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-2xl font-bold text-white">Choose Company</h2>
                <p className="text-gray-400 mt-1">Select the company you want to prepare for.</p>
              </div>
              <div className="text-cyan-400 text-sm font-medium">{companies.length} Companies</div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-5">
              {companies.map((item, index) => {
                const Icon = item.icon;
                const active = company === item.name;
                return (
                  <motion.div
                    key={item.name}
                    initial={{ opacity: 0, y: 25 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.15 * index }}
                    whileHover={{ scale: 1.05, y: -6 }}
                    whileTap={{ scale: 0.96 }}
                    onClick={() => setCompany(item.name)}
                    className={`cursor-pointer rounded-2xl border p-6 transition-all duration-300 relative overflow-hidden ${active ? "border-cyan-400 bg-cyan-500/10 shadow-[0_0_30px_rgba(6,182,212,0.35)]" : "border-slate-700 bg-slate-900 hover:border-cyan-500"}`}
                  >
                    {active && <motion.div layoutId="companyGlow" className="absolute inset-0 rounded-2xl bg-cyan-500/10" />}
                    {active && <motion.div layoutId="companyCheck" className="absolute top-3 right-3"><FaCheckCircle className="text-cyan-400 text-lg" /></motion.div>}
                    <div className="relative z-10">
                      <div className={`w-16 h-16 rounded-2xl flex items-center justify-center mx-auto ${active ? "bg-cyan-500/20" : "bg-slate-800"}`}><Icon className={`text-3xl ${item.color}`} /></div>
                      <h3 className="text-white text-lg font-semibold text-center mt-5">{item.name}</h3>
                      <p className="text-gray-400 text-sm text-center mt-2">AI Interview</p>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 }} className="mt-14">
            <div className="flex justify-between items-center mb-6">
              <div>
                <h2 className="text-2xl font-bold text-white">Interview Type</h2>
                <p className="text-gray-400 mt-1">Choose the type of interview you want to practice.</p>
              </div>
              <div className="text-cyan-400 text-sm font-medium">{interviewTypes.length} Categories</div>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              {interviewTypes.map((item, index) => {
                const Icon = item.icon;
                const active = interviewType === item.name;
                return (
                  <motion.div
                    key={item.name}
                    initial={{ opacity: 0, y: 25 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.15 * index }}
                    whileHover={{ scale: 1.02, y: -4 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => setInterviewType(item.name)}
                    className={`cursor-pointer relative overflow-hidden rounded-2xl border p-6 transition-all duration-300 ${active ? "border-cyan-400 bg-cyan-500/10 shadow-[0_0_30px_rgba(6,182,212,0.25)]" : "border-slate-700 bg-slate-900 hover:border-cyan-500"}`}
                  >
                    {active && <motion.div layoutId="typeGlow" className="absolute inset-0 bg-cyan-500/5" />}
                    <div className="relative z-10 flex justify-between items-start">
                      <div className="flex gap-5">
                        <div className={`w-16 h-16 rounded-2xl flex items-center justify-center ${active ? "bg-cyan-500/20" : "bg-slate-800"}`}><Icon className={`text-3xl ${active ? "text-cyan-400" : "text-gray-300"}`} /></div>
                        <div>
                          <h3 className="text-white text-xl font-semibold">{item.name}</h3>
                          <p className="text-gray-400 mt-2 text-sm leading-6">{item.description}</p>
                        </div>
                      </div>
                      {active && <motion.div layoutId="typeCheck"><FaCheckCircle className="text-cyan-400 text-xl" /></motion.div>}
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.7 }} className="grid lg:grid-cols-2 gap-8 mt-14">
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
              <div className="flex items-center gap-3 mb-6"><FaBolt className="text-yellow-400 text-xl" /><h2 className="text-2xl font-bold text-white">Difficulty</h2></div>
              <div className="flex gap-4">
                {difficulties.map((level) => {
                  const active = difficulty === level;
                  const colors = { Easy: "from-emerald-500 to-green-600", Medium: "from-yellow-500 to-orange-500", Hard: "from-red-500 to-pink-600" };
                  return (
                    <motion.button
                      key={level}
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.94 }}
                      onClick={() => setDifficulty(level)}
                      className={`flex-1 rounded-xl py-4 font-semibold transition-all ${active ? `bg-gradient-to-r ${colors[level]} text-white shadow-lg` : "bg-slate-800 text-gray-300 hover:bg-slate-700"}`}
                    >
                      {level}
                    </motion.button>
                  );
                })}
              </div>
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
              <div className="flex items-center justify-between mb-6"><h2 className="text-2xl font-bold text-white">Questions</h2><span className="text-cyan-400 font-semibold">{questions} Selected</span></div>
              <div className="grid grid-cols-4 gap-4">
                {questionOptions.map((count) => {
                  const active = questions === count;
                  return (
                    <motion.button
                      key={count}
                      whileHover={{ scale: 1.06 }}
                      whileTap={{ scale: 0.92 }}
                      onClick={() => setQuestions(count)}
                      className={`rounded-xl py-5 font-bold text-lg transition-all ${active ? "bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-lg shadow-cyan-500/30" : "bg-slate-800 text-gray-300 hover:bg-slate-700"}`}
                    >
                      {count}
                    </motion.button>
                  );
                })}
              </div>
              <motion.div key={estimatedTime} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="mt-6 rounded-xl bg-slate-950 border border-slate-800 p-4">
                <div className="flex justify-between"><span className="text-gray-400">Estimated Duration</span><span className="text-cyan-400 font-semibold font-mono">{estimatedTime}</span></div>
              </motion.div>
            </div>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.8 }} className="grid lg:grid-cols-2 gap-8 mt-14">
            <motion.div layout className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
              <div className="flex items-center justify-between mb-6"><h2 className="text-2xl font-bold text-white">Interview Summary</h2><FaCheckCircle className="text-cyan-400 text-2xl" /></div>
              <div className="space-y-5">
                <div className="flex justify-between"><span className="text-gray-400">Company</span><span className="text-white font-semibold">{company}</span></div>
                <div className="flex justify-between"><span className="text-gray-400">Interview Type</span><span className="text-white font-semibold">{interviewType}</span></div>
                <div className="flex justify-between"><span className="text-gray-400">Difficulty</span><span className="text-white font-semibold">{difficulty}</span></div>
                <div className="flex justify-between"><span className="text-gray-400">Questions</span><span className="text-white font-semibold">{questions}</span></div>
                <div className="flex justify-between"><span className="text-gray-400">Mode</span><span className="text-cyan-400 font-semibold capitalize">{mode}</span></div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Estimated Time</span>
                  <span className="text-yellow-400 font-semibold font-mono">{estimatedTime}</span>
                </div>
                {resumeBased && (
                  <div className="flex justify-between border-t border-slate-800 pt-3 mt-1">
                    <span className="text-cyan-400 text-xs font-semibold uppercase tracking-wider">Target Matrix:</span>
                    <span className="text-xs bg-cyan-500/20 text-cyan-300 px-2.5 py-0.5 rounded-full border border-cyan-500/30">Resume Adaptive</span>
                  </div>
                )}
              </div>
            </motion.div>

            <motion.div whileHover={{ scale: 1.02 }} className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
              <div className="flex items-center gap-3 mb-6"><FaBrain className="text-cyan-400 text-2xl" /><h2 className="text-2xl font-bold text-white">AI Interview Tips</h2></div>
              <div className="space-y-4">
                {["Speak confidently and clearly.", "Think before answering.", "Explain your reasoning.", "Give practical examples.", "Keep answers concise.", "Maintain eye contact (voice/video)."].map((tip, index) => (
                  <motion.div key={tip} initial={{ opacity: 0, x: -15 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.1 * index }} className="flex items-start gap-3">
                    <FaCheckCircle className="text-emerald-400 mt-1 flex-shrink-0" />
                    <p className="text-gray-300 leading-6">{tip}</p>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.9 }} className="mt-16">
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={startInterview}
              className="relative overflow-hidden w-full rounded-2xl py-5 bg-gradient-to-r from-cyan-500 via-blue-600 to-indigo-600 text-white font-bold text-xl shadow-[0_0_35px_rgba(6,182,212,0.45)] transition-all"
            >
              <motion.div
                animate={{ x: ["-100%", "150%"] }}
                transition={{ repeat: Infinity, duration: 2.8, ease: "linear" }}
                className="absolute inset-y-0 w-32 bg-white/20 blur-xl skew-x-12"
              />
              <div className="relative z-10 flex justify-center items-center gap-4"><FaPlay /><span>Start AI Interview</span></div>
            </motion.button>
          </motion.div>
        </div>
      </motion.div>
    </div>
  );
}

export default InterviewOptions;