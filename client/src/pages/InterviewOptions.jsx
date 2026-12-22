import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { motion } from "framer-motion";
import axios from "axios";
import toast from "react-hot-toast";
import { FaAmazon, FaGoogle, FaMicrosoft, FaApple, FaArrowLeft } from "react-icons/fa";
import { SiMeta } from "react-icons/si";

const COMPANIES = [
  { name: "Amazon", icon: FaAmazon, color: "text-orange-400" },
  { name: "Google", icon: FaGoogle, color: "text-red-400" },
  { name: "Microsoft", icon: FaMicrosoft, color: "text-blue-400" },
  { name: "Meta", icon: SiMeta, color: "text-blue-500" },
  { name: "Apple", icon: FaApple, color: "text-gray-200" },
];
const TYPES = [
  { name: "Technical", description: "DSA, system design, coding" },
  { name: "HR", description: "Behavioral questions" },
  { name: "Mixed", description: "Technical and HR" },
  { name: "Resume Based", description: "Built from your resume" },
];
const DIFFICULTIES = [
  { name: "Easy", description: "Fresher" },
  { name: "Medium", description: "2-4 years" },
  { name: "Hard", description: "Senior" },
];
const COUNTS = [5, 10, 15, 20];
const MINUTES = { 5: 8, 10: 15, 15: 22, 20: 30 };

// A single choice chip used by every option row
function Choice({ active, onClick, children, className = "" }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-xl border px-4 py-3 text-left text-sm transition-all duration-200 active:scale-[0.97] ${
        active
          ? "border-cyan-400 bg-gradient-to-br from-cyan-500/20 to-sky-400/10 text-white shadow-[0_0_28px_-6px_rgba(34,211,238,0.55)]"
          : "border-slate-700/60 bg-slate-900/50 text-slate-400 hover:-translate-y-0.5 hover:border-cyan-500/40 hover:text-white"
      } ${className}`}
    >
      {children}
    </button>
  );
}

function Section({ title, step, hint, children }) {
  return (
    <section className="glass rounded-2xl p-5 sm:p-6">
      <div className="mb-4 flex items-center gap-3">
        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-br from-cyan-400 to-sky-500 text-xs font-bold text-white">{step}</span>
        <h2 className="font-semibold text-white">{title}</h2>
        {hint && <span className="ml-auto hidden text-xs text-slate-500 sm:block">{hint}</span>}
      </div>
      {children}
    </section>
  );
}

function InterviewOptions() {
  const navigate = useNavigate();
  const location = useLocation();
  const state = location.state || {};
  const mode = state.mode || "voice";

  const [company, setCompany] = useState(state.company || "Amazon");
  const [difficulty, setDifficulty] = useState(state.difficulty || "Medium");
  const [questions, setQuestions] = useState(state.questions || 10);
  const [interviewType, setInterviewType] = useState(state.interviewType || "Technical");
  const [resumeText, setResumeText] = useState("");
  const [starting, setStarting] = useState(false);

  const resumeBased = interviewType === "Resume Based";

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) return;
    axios
      .get(`${import.meta.env.VITE_API_URL}/api/resume/latest`, { headers: { Authorization: `Bearer ${token}` } })
      .then((res) => setResumeText(res.data?.resume?.resumeText || ""))
      .catch(() => setResumeText(localStorage.getItem("resumeText") || "")); // 404 just means no resume yet
  }, []);

  const startInterview = async () => {
    if (starting) return; // guards double-click creating two interviews
    if (resumeBased && !resumeText.trim()) {
      toast.error("Upload your resume on the Profile page first.");
      return;
    }
    setStarting(true);
    try {
      const token = localStorage.getItem("token");
      const response = await axios.post(
        `${import.meta.env.VITE_API_URL}/api/interview/create`,
        { company, interviewType, difficulty, questionCount: questions, mode, resumeBased, resumeText },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      navigate("/interview-loading", {
        state: { mode, company, difficulty, questions, interviewType, interview: response.data.interview },
      });
    } catch (error) {
      toast.error(error.response?.data?.message || "Could not start the interview. Please try again.");
      setStarting(false);
    }
  };

  return (
    <div className="h-screen overflow-y-auto">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: "easeOut" }}
        className="mx-auto max-w-3xl px-6 pb-40 pt-8"
      >
        <button
          onClick={() => navigate("/interview-mode")}
          className="mb-8 inline-flex items-center gap-2 text-sm text-slate-500 transition hover:text-white"
        >
          <FaArrowLeft className="text-xs" /> Back
        </button>

        <h1 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">Set up your <span className="text-shimmer">interview</span></h1>
        <p className="mt-2 text-slate-400">
          {mode === "voice" ? "Voice" : "Text"} interview · about {MINUTES[questions]} minutes
        </p>

        <div className="mt-8 space-y-5">
          <Section step={1} title="Company" hint="Sets the question style">
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
              {COMPANIES.map(({ name, icon: Icon, color }) => (
                <Choice key={name} active={company === name} onClick={() => setCompany(name)} className="flex flex-col items-center gap-2 py-4 text-center">
                  <Icon className={`text-2xl ${color}`} />
                  {name}
                </Choice>
              ))}
            </div>
          </Section>

          <Section step={2} title="Round type" hint="Technical, behavioral or both">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {TYPES.map((t) => (
                <Choice key={t.name} active={interviewType === t.name} onClick={() => setInterviewType(t.name)}>
                  <span className="block font-medium text-white">{t.name}</span>
                  <span className="text-xs text-slate-500">{t.description}</span>
                </Choice>
              ))}
            </div>
            {resumeBased && !resumeText && (
              <p className="mt-3 text-sm text-amber-400">
                No resume found.{" "}
                <button onClick={() => navigate("/profile")} className="underline hover:text-amber-300">
                  Upload one on your profile
                </button>
                .
              </p>
            )}
          </Section>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <Section step={3} title="Difficulty">
              <div className="grid grid-cols-3 gap-3">
                {DIFFICULTIES.map((d) => (
                  <Choice key={d.name} active={difficulty === d.name} onClick={() => setDifficulty(d.name)} className="text-center">
                    <span className="block font-medium text-white">{d.name}</span>
                    <span className="text-xs text-slate-500">{d.description}</span>
                  </Choice>
                ))}
              </div>
            </Section>

            <Section step={4} title="Number of questions">
              <div className="grid grid-cols-4 gap-3">
                {COUNTS.map((n) => (
                  <Choice key={n} active={questions === n} onClick={() => setQuestions(n)} className="text-center">
                    {n}
                  </Choice>
                ))}
              </div>
            </Section>
          </div>
        </div>
      </motion.div>

      {/* Sticky start bar */}
      <div className="fixed inset-x-0 bottom-0 border-t border-slate-800 bg-slate-950/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-4 px-6 py-4">
          <p className="truncate text-sm text-slate-400">
            {company} · {interviewType} · {difficulty} · {questions} questions
          </p>
          <button
            onClick={startInterview}
            disabled={starting}
            className="shrink-0 rounded-xl bg-gradient-to-r from-cyan-400 to-sky-400 px-7 py-3 text-sm font-semibold text-white shadow-[0_0_28px_rgba(34,211,238,0.3)] transition hover:brightness-110 active:scale-[0.98] disabled:opacity-60"
          >
            {starting ? "Starting…" : "Start interview"}
          </button>
        </div>
      </div>
    </div>
  );
}

export default InterviewOptions;
