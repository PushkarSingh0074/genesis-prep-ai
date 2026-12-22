import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { FaMicrophone, FaFileAlt, FaChartLine } from "react-icons/fa";
import Logo from "./Logo";

const FEATURES = [
  { icon: <FaMicrophone />, title: "Realistic interviews", text: "Practice by voice or text with questions tuned to the company, role and difficulty you pick." },
  { icon: <FaFileAlt />, title: "Built from your resume", text: "Upload your resume and get questions about your own projects and skills, plus an ATS score." },
  { icon: <FaChartLine />, title: "Feedback that sticks", text: "Every answer is scored with clear strengths, gaps and a report you can export as a PDF." },
];

const STEPS = ["Choose a company and role", "Answer the questions", "Review your score and improve"];

const fade = (i = 0) => ({
  initial: { opacity: 0, y: 16 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true },
  transition: { duration: 0.45, delay: i * 0.08 },
});

export default function WelcomeScreen() {
  return (
    <div className="relative min-h-screen overflow-x-hidden bg-slate-950 text-white">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[520px] bg-[radial-gradient(ellipse_at_top,rgba(34,211,238,0.16),transparent_65%)]" />

      <header className="relative z-10 mx-auto flex max-w-6xl items-center justify-between px-5 py-5 sm:px-8">
        <Logo />
        <nav className="flex items-center gap-2 sm:gap-3">
          <Link to="/login" className="rounded-xl px-4 py-2 text-sm font-medium text-slate-300 transition hover:text-white">Sign in</Link>
          <Link to="/register" className="rounded-xl bg-cyan-500 px-4 py-2 text-sm font-semibold text-slate-950 transition hover:bg-cyan-400">Get started</Link>
        </nav>
      </header>

      <main className="relative z-10 mx-auto max-w-6xl px-5 sm:px-8">
        <section className="py-16 text-center sm:py-24">
          <motion.p {...fade(0)} className="mx-auto mb-5 w-fit rounded-full border border-cyan-500/30 bg-cyan-500/10 px-4 py-1.5 text-xs font-medium text-cyan-300">
            AI mock interviews
          </motion.p>
          <motion.h1 {...fade(1)} className="mx-auto max-w-3xl text-4xl font-bold tracking-tight sm:text-6xl">
            Walk into your next interview <span className="text-cyan-300">ready</span>
          </motion.h1>
          <motion.p {...fade(2)} className="mx-auto mt-5 max-w-xl text-base text-slate-400 sm:text-lg">
            Practice with an AI interviewer, get instant feedback on every answer, and track your progress until you are confident.
          </motion.p>
          <motion.div {...fade(3)} className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link to="/register" className="w-full rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 px-8 py-3.5 font-semibold text-white shadow-lg shadow-cyan-500/10 transition hover:brightness-110 sm:w-auto">
              Create free account
            </Link>
            <Link to="/login" className="w-full rounded-xl border border-slate-700 px-8 py-3.5 font-semibold text-slate-200 transition hover:border-cyan-500 sm:w-auto">
              Sign in
            </Link>
          </motion.div>
        </section>

        <section className="grid gap-4 pb-16 sm:grid-cols-3">
          {FEATURES.map((f, i) => (
            <motion.div key={f.title} {...fade(i)} className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6">
              <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-cyan-500/10 text-cyan-300">{f.icon}</div>
              <h3 className="font-semibold">{f.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-400">{f.text}</p>
            </motion.div>
          ))}
        </section>

        <section className="pb-20">
          <h2 className="mb-8 text-center text-2xl font-bold">How it works</h2>
          <div className="grid gap-4 sm:grid-cols-3">
            {STEPS.map((s, i) => (
              <motion.div key={s} {...fade(i)} className="flex items-center gap-4 rounded-2xl border border-slate-800 p-5">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-cyan-500 text-sm font-bold text-slate-950">{i + 1}</span>
                <span className="text-sm text-slate-300">{s}</span>
              </motion.div>
            ))}
          </div>
        </section>
      </main>

      <footer className="relative z-10 border-t border-slate-800 py-6 text-center text-xs text-slate-500">
        © {new Date().getFullYear()} Genesis Prep AI
      </footer>
    </div>
  );
}
