import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { FaCheckCircle } from "react-icons/fa";
import Logo, { Planet } from "./Logo";
import ThemeToggle from "./ThemeToggle";

const POINTS = ["Voice and text mock interviews", "Questions built from your resume", "Instant scores and PDF reports"];

// Two-column auth layout: planet + pitch on the left (desktop only), form on the right.
export default function AuthShell({ children }) {
  return (
    <div className="relative grid min-h-screen overflow-hidden lg:grid-cols-2">
      <div className="pointer-events-none absolute -left-32 top-10 h-[460px] w-[460px] rounded-full bg-cyan-500/10 blur-[120px]" />
      <div className="pointer-events-none absolute -right-32 bottom-0 h-[460px] w-[460px] rounded-full bg-violet-600/15 blur-[130px]" />

      <div className="relative z-10 hidden flex-col justify-between p-12 lg:flex">
        <Link to="/"><Logo /></Link>
        <div>
          <div style={{ animation: "floaty 7s ease-in-out infinite" }} className="">
            <Planet size={420} className="h-auto w-full max-w-[420px]" />
          </div>
          <h2 className="mt-4 max-w-md text-4xl font-bold leading-tight tracking-tight text-white">
            Practice today. <span className="text-shimmer">Get hired tomorrow.</span>
          </h2>
          <ul className="mt-8 space-y-3">
            {POINTS.map((p, i) => (
              <motion.li key={p} initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.3 + i * 0.12 }} className="flex items-center gap-3 text-slate-300">
                <FaCheckCircle className="text-cyan-400" /> {p}
              </motion.li>
            ))}
          </ul>
        </div>
        <p className="text-xs text-slate-500">© {new Date().getFullYear()} Genesis Prep AI</p>
      </div>

      <div className="relative z-10 flex items-center justify-center px-5 py-10">
        <ThemeToggle className="absolute right-4 top-4" />
        {children}
      </div>
    </div>
  );
}
