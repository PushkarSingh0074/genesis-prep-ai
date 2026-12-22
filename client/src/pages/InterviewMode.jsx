import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { FaMicrophone, FaKeyboard, FaArrowLeft, FaCheck } from "react-icons/fa";
import { Planet } from "../components/Logo";

const MODES = [
  {
    id: "voice",
    icon: FaMicrophone,
    title: "Voice interview",
    tag: "Most realistic",
    tone: "from-cyan-400 to-sky-500",
    glow: "hover:shadow-[0_20px_60px_-20px_rgba(56,217,243,.55)] hover:border-cyan-400/60",
    points: ["The AI reads each question aloud", "You answer out loud, like a real call", "Best for speaking confidence"],
  },
  {
    id: "text",
    icon: FaKeyboard,
    title: "Text interview",
    tag: "Quiet and fast",
    tone: "from-fuchsia-400 to-violet-500",
    glow: "hover:shadow-[0_20px_60px_-20px_rgba(192,132,252,.55)] hover:border-violet-400/60",
    points: ["Read each question on screen", "Type your answer at your own pace", "Works anywhere, no microphone"],
  },
];

export default function InterviewMode() {
  const navigate = useNavigate();

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center overflow-x-hidden px-5 py-16 text-center">
      <button
        type="button"
        onClick={() => navigate("/dashboard")}
        className="glass absolute left-4 top-4 z-20 flex items-center gap-2 rounded-xl px-4 py-2 text-sm text-slate-300 transition hover:text-white sm:left-8 sm:top-8"
      >
        <FaArrowLeft /> Back
      </button>

      <motion.div initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: "spring", stiffness: 110 }}>
        <Planet size={window.innerWidth < 640 ? 230 : 290} />
      </motion.div>

      <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="mt-2 text-3xl font-bold text-white sm:text-5xl">
        How do you want to <span className="text-shimmer">practice?</span>
      </motion.h1>
      <p className="mt-3 text-slate-400">Pick a style. You can change it next time.</p>

      <div className="mt-8 grid w-full max-w-3xl grid-cols-1 gap-5 sm:grid-cols-2">
        {MODES.map((m, i) => (
          <motion.button
            key={m.id}
            type="button"
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.35 + i * 0.1, type: "spring", stiffness: 120, damping: 16 }}
            whileHover={{ y: -6 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate("/interview-options", { state: { mode: m.id } })}
            className={`glass rounded-3xl p-7 text-left transition-shadow focus:outline-none focus:ring-2 focus:ring-cyan-400 ${m.glow}`}
          >
            <div className="flex items-center justify-between">
              <span className={`flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br ${m.tone} text-2xl text-white shadow-lg`}>
                <m.icon />
              </span>
              <span className="rounded-full border border-slate-700 px-3 py-1 text-xs text-slate-300">{m.tag}</span>
            </div>
            <h2 className="mt-5 text-xl font-bold text-white">{m.title}</h2>
            <ul className="mt-3 space-y-2">
              {m.points.map((p) => (
                <li key={p} className="flex items-start gap-2 text-sm text-slate-400">
                  <FaCheck className="mt-1 shrink-0 text-xs text-cyan-300" /> {p}
                </li>
              ))}
            </ul>
          </motion.button>
        ))}
      </div>
    </div>
  );
}
