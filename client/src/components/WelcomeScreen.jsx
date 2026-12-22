import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { FaMicrophone, FaFileAlt, FaChartLine, FaBolt, FaBuilding, FaFilePdf } from "react-icons/fa";
import Logo, { Planet } from "./Logo";
import ThemeToggle from "./ThemeToggle";

// Random but fixed per page load, so stars do not jump when the component re-renders
const r = (min, max) => min + Math.random() * (max - min);
const STARS = Array.from({ length: 110 }, () => ({
  left: `${r(0, 100)}%`, top: `${r(0, 100)}%`, size: r(1, 2.6), d: `${r(2.5, 7)}s`, delay: `${r(0, 6)}s`,
}));
const SHOOTERS = Array.from({ length: 4 }, (_, i) => ({ left: `${r(45, 100)}%`, top: `${r(0, 40)}%`, d: `${r(9, 15)}s`, delay: `${i * 3.2 + r(0, 2)}s` }));

const WORDS = ["Practice", "Analyze", "Improve", "Get hired"];

const FEATURES = [
  { icon: <FaMicrophone />, title: "Voice or text interviews", text: "Talk to an AI interviewer that speaks every question, or type your answers at your own pace." },
  { icon: <FaFileAlt />, title: "Built from your resume", text: "Upload a PDF and get questions about your own projects, plus an ATS score and skill gaps." },
  { icon: <FaBuilding />, title: "Company-style rounds", text: "Amazon, Google, Microsoft, Meta, Apple. Pick the company, track and difficulty." },
  { icon: <FaChartLine />, title: "Progress you can see", text: "Scores, streaks and topic mastery across every session, with clear next steps." },
  { icon: <FaBolt />, title: "Instant feedback", text: "Every answer is evaluated on the spot with strengths and what to fix." },
  { icon: <FaFilePdf />, title: "Shareable reports", text: "Export a clean PDF report of any interview in one click." },
];

const STEPS = [
  ["Choose your round", "Company, role type, difficulty and length."],
  ["Answer the questions", "Speak or type. The AI adapts as you go."],
  ["Review and level up", "Get your score, report and a plan to improve."],
];

const fade = (i = 0) => ({
  initial: { opacity: 0, y: 22 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-40px" },
  transition: { duration: 0.55, delay: i * 0.08 },
});

function RotatingWord() {
  const [i, setI] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setI((n) => (n + 1) % WORDS.length), 2200);
    return () => clearInterval(t);
  }, []);
  return (
    <motion.span key={i} initial={{ opacity: 0, y: 14, filter: "blur(6px)" }} animate={{ opacity: 1, y: 0, filter: "blur(0px)" }} transition={{ duration: 0.45 }} className="text-shimmer inline-block">
      {WORDS[i]}
    </motion.span>
  );
}

export default function WelcomeScreen() {
  return (
    <div className="relative min-h-screen overflow-x-hidden bg-slate-950 text-white">
      {/* Space backdrop */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[900px] overflow-hidden">
        <div className="absolute -left-40 top-20 h-[520px] w-[520px] rounded-full bg-cyan-500/15 blur-[130px]" style={{ animation: "drift 16s ease-in-out infinite" }} />
        <div className="absolute -right-40 top-60 h-[560px] w-[560px] rounded-full bg-violet-600/20 blur-[140px]" style={{ animation: "drift 20s ease-in-out 2s infinite" }} />
        {STARS.map((s, i) => (
          <span key={i} className="star" style={{ left: s.left, top: s.top, width: s.size, height: s.size, "--d": s.d, "--delay": s.delay }} />
        ))}
        {SHOOTERS.map((s, i) => (
          <span key={i} className="shooting-star" style={{ left: s.left, top: s.top, "--d": s.d, "--delay": s.delay }} />
        ))}
      </div>

      <header className="relative z-10 mx-auto flex max-w-6xl items-center justify-between px-5 py-5 sm:px-8">
        <Logo />
        <nav className="flex items-center gap-1 sm:gap-3">
          <ThemeToggle />
          <Link to="/login" className="whitespace-nowrap rounded-xl px-3 py-2 text-sm font-medium text-slate-300 transition hover:text-white">Sign in</Link>
          <Link to="/register" className="whitespace-nowrap rounded-xl bg-cyan-400 px-3.5 py-2 text-sm font-semibold text-slate-950 shadow-[0_0_24px_rgba(34,211,238,0.35)] transition hover:bg-cyan-300">Get started</Link>
        </nav>
      </header>

      <main className="relative z-10 mx-auto max-w-6xl px-5 sm:px-8">
        {/* HERO */}
        <section className="flex flex-col items-center pb-20 pt-6 text-center sm:pt-10">
          <motion.div initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 1.1, ease: "easeOut" }} style={{ animation: "floaty 7s ease-in-out infinite" }}>
            <Planet size={460} className="h-auto w-[300px] sm:w-[460px]" />
          </motion.div>

          <motion.h1 {...fade(1)} className="mt-2 text-5xl font-extrabold tracking-tight sm:text-7xl">
            Genesis <span className="text-shimmer">Prep AI</span>
          </motion.h1>

          <motion.p {...fade(2)} className="mt-5 text-2xl font-light text-slate-300 sm:text-3xl">
            <RotatingWord />
          </motion.p>
          <motion.p {...fade(3)} className="mx-auto mt-4 max-w-xl text-base text-slate-400 sm:text-lg">
            Master every interview with an AI that listens, evaluates and coaches you until you are ready.
          </motion.p>

          <motion.div {...fade(4)} className="mt-9 flex w-full flex-col items-center justify-center gap-3 sm:w-auto sm:flex-row">
            <Link to="/register" className="w-full rounded-2xl bg-gradient-to-r from-cyan-400 to-sky-400 px-9 py-4 font-semibold text-white shadow-[0_0_40px_rgba(34,211,238,0.35)] transition hover:scale-[1.03] hover:brightness-110 sm:w-auto">
              Start free
            </Link>
            <Link to="/login" className="w-full rounded-2xl border border-slate-700 bg-slate-900/60 px-9 py-4 font-semibold text-slate-200 backdrop-blur transition hover:border-cyan-400 sm:w-auto">
              Sign in
            </Link>
          </motion.div>

          <motion.div {...fade(5)} className="mt-14 grid w-full max-w-2xl grid-cols-3 divide-x divide-slate-800 rounded-2xl border border-slate-800 bg-slate-900/40 py-4 backdrop-blur">
            {[["5", "Top companies"], ["Voice + Text", "Interview modes"], ["PDF", "Instant reports"]].map(([a, b]) => (
              <div key={b} className="px-2">
                <div className="text-lg font-bold text-cyan-300 sm:text-2xl">{a}</div>
                <div className="mt-0.5 text-[11px] text-slate-400 sm:text-xs">{b}</div>
              </div>
            ))}
          </motion.div>
        </section>

        {/* FEATURES */}
        <section className="pb-24">
          <motion.h2 {...fade()} className="mb-3 text-center text-3xl font-bold sm:text-4xl">Everything you need to get ready</motion.h2>
          <motion.p {...fade(1)} className="mx-auto mb-10 max-w-lg text-center text-slate-400">One place to practice, measure and improve.</motion.p>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((f, i) => (
              <motion.div key={f.title} {...fade(i % 3)} whileHover={{ y: -6 }} className="group rounded-2xl border border-slate-800 bg-gradient-to-b from-slate-900/80 to-slate-950/60 p-6 backdrop-blur transition-colors hover:border-cyan-500/50 hover:shadow-[0_0_40px_rgba(34,211,238,0.08)]">
                <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-cyan-400/10 text-lg text-cyan-300 transition group-hover:bg-cyan-400/20">{f.icon}</div>
                <h3 className="font-semibold">{f.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-400">{f.text}</p>
              </motion.div>
            ))}
          </div>
        </section>

        {/* HOW IT WORKS */}
        <section className="pb-24">
          <motion.h2 {...fade()} className="mb-10 text-center text-3xl font-bold sm:text-4xl">How it works</motion.h2>
          <div className="relative grid gap-4 sm:grid-cols-3">
            {STEPS.map(([t, d], i) => (
              <motion.div key={t} {...fade(i)} className="relative rounded-2xl border border-slate-800 bg-slate-900/50 p-6">
                <span className="mb-4 flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-cyan-400 to-violet-500 font-bold text-slate-950">{i + 1}</span>
                <h3 className="font-semibold">{t}</h3>
                <p className="mt-1.5 text-sm text-slate-400">{d}</p>
              </motion.div>
            ))}
          </div>
        </section>

        {/* FINAL CTA */}
        <motion.section {...fade()} className="relative mb-20 overflow-hidden rounded-3xl border border-cyan-500/20 bg-gradient-to-br from-slate-900 via-slate-900 to-cyan-950/40 px-6 py-14 text-center">
          <div className="pointer-events-none absolute -top-24 left-1/2 h-64 w-64 -translate-x-1/2 rounded-full bg-cyan-400/20 blur-[90px]" />
          <h2 className="relative text-3xl font-bold sm:text-4xl">Your next interview starts here</h2>
          <p className="relative mx-auto mt-3 max-w-md text-slate-400">Create a free account and run your first mock interview in minutes.</p>
          <Link to="/register" className="relative mt-8 inline-block rounded-2xl bg-gradient-to-r from-cyan-400 to-sky-400 px-10 py-4 font-semibold text-white shadow-[0_0_40px_rgba(34,211,238,0.3)] transition hover:scale-[1.03]">
            Create free account
          </Link>
        </motion.section>
      </main>

      <footer className="relative z-10 border-t border-slate-800/80 py-6 text-center text-xs text-slate-500">
        © {new Date().getFullYear()} Genesis Prep AI
      </footer>
    </div>
  );
}
