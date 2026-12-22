import AICore from "../components/AICore/AICore";
import { motion, AnimatePresence } from "framer-motion";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";


// Generated once so the ring doesn't reshuffle on every render
const BOOT_DOTS = Array.from({ length: 120 }, () => ({
  radius: 320 + Math.random() * 80,
  dur: 2 + Math.random() * 3,
  delay: Math.random() * 2,
}));
function AIBoot() {
  const navigate = useNavigate();

  // Step 5 Change: Loading text array migrated smoothly to Genesis Architecture
  const loadingTexts = [
    "Initializing Genesis Core...",
    "Loading AI Memory...",
    "Preparing Voice Engine...",
    "Synchronizing Interview Modules...",
    "Launching Genesis Prep AI..."
  ];

  const [step, setStep] = useState(0);

  useEffect(() => {
    if (step < loadingTexts.length - 1) {
      const timer = setTimeout(() => {
        setStep((prev) => prev + 1);
      }, 900);

      return () => clearTimeout(timer);
    }

    const finish = setTimeout(() => {
      navigate("/interview-mode");
    }, 1600);

    return () => clearTimeout(finish);
  }, [step, navigate]);

  return (
    <div className="relative h-screen overflow-hidden bg-gradient-to-br from-slate-950 via-slate-900 to-black flex items-center justify-center select-none">

      {/* Background Ambient Glow */}
      <motion.div
        animate={{
          scale: [1, 1.3, 1],
          opacity: [0.2, 0.55, 0.2],
        }}
        transition={{
          repeat: Infinity,
          duration: 6,
        }}
        className="absolute w-[700px] h-[700px] rounded-full bg-cyan-500/10 blur-[160px] pointer-events-none"
      />

      {/* Animated Grid Layer */}
      <div className="absolute inset-0 opacity-[0.05] bg-[linear-gradient(#38bdf810_1px,transparent_1px),linear-gradient(90deg,#38bdf810_1px,transparent_1px)] bg-[size:45px_45px] pointer-events-none" />

      {/* Floating Orbital Particle Field */}
      <motion.div
        animate={{ rotate: 360 }}
        transition={{
          duration: 80,
          repeat: Infinity,
          ease: "linear",
        }}
        className="absolute w-[900px] h-[900px] pointer-events-none"
      >
        {BOOT_DOTS.map((d, i) => {
          const angle = (i / 120) * Math.PI * 2;
          const radius = d.radius;

          return (
            <motion.div
              key={i}
              className="absolute w-1 h-1 rounded-full bg-cyan-300"
              style={{
                left: `calc(50% + ${Math.cos(angle) * radius}px)`,
                top: `calc(50% + ${Math.sin(angle) * radius}px)`,
              }}
              animate={{
                opacity: [0.2, 1, 0.2],
                scale: [0.8, 1.8, 0.8],
              }}
              transition={{
                repeat: Infinity,
                duration: d.dur,
                delay: d.delay,
              }}
            />
          );
        })}
      </motion.div>

      {/* Main UI Group */}
      <motion.div
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{
          duration: 1.2,
          type: "spring",
        }}
        className="relative z-20 flex flex-col items-center"
      >
        <AICore size={260} state="loading" />

        {/* Brand Change Configured */}
        <motion.h1
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="text-5xl font-bold text-white mt-8 tracking-wide"
        >
          Genesis Prep AI
        </motion.h1>

        {/* Dynamic Log Feed Controls */}
        <div className="h-10 mt-4 flex items-center justify-center">
          <AnimatePresence mode="wait">
            <motion.p
              key={step}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3 }}
              className="text-cyan-300 text-lg font-medium"
            >
              {loadingTexts[step]}
            </motion.p>
          </AnimatePresence>
        </div>

        {/* Progress Bar Container */}
        <div className="w-96 mt-6">
          <div className="h-2 bg-slate-800/80 rounded-full overflow-hidden border border-slate-700/20">
            <motion.div
              animate={{ width: `${((step + 1) / loadingTexts.length) * 100}%` }}
              transition={{ duration: 0.6 }}
              className="h-full bg-gradient-to-r from-cyan-400 via-blue-500 to-purple-500"
            />
          </div>
        </div>

        {/* Live Active Boot Trackers */}
        <div className="mt-10 space-y-2 text-left w-72 mx-auto">
          {loadingTexts.map((item, index) => {
            const isCompleted = index < step;
            const isActive = index === step;

            return (
              <motion.div
                key={item}
                initial={{ opacity: 0 }}
                animate={{
                  opacity: index <= step ? 1 : 0.3,
                  x: isActive ? 6 : 0
                }}
                transition={{ duration: 0.3 }}
                className={`text-sm flex items-center gap-2 font-mono transition-colors ${
                  isCompleted
                    ? "text-emerald-400 font-bold"
                    : isActive
                    ? "text-cyan-400 animate-pulse font-bold"
                    : "text-slate-500"
                }`}
              >
                <span>{isCompleted ? "✓" : "•"}</span>
                <span>{item}</span>
              </motion.div>
            );
          })}
        </div>

        {/* Version Layout Node */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 0.6 }}
          transition={{ delay: 1.5 }}
          className="mt-12 text-slate-500 text-xs tracking-widest font-mono"
        >
          GENESIS PREP AI • v1.0.0
        </motion.div>
      </motion.div>

      {/* Bottom Technical Label */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 0.4 }}
        transition={{ delay: 2 }}
        className="absolute bottom-8 text-center pointer-events-none"
      >
        <p className="text-slate-500 text-sm tracking-wide">
          Powered by Artificial Intelligence
        </p>
      </motion.div>

      {/* Screen Blackout Transition Fade */}
      <AnimatePresence>
        {step === loadingTexts.length - 1 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{
              delay: 1,
              duration: 0.8,
            }}
            className="absolute inset-0 bg-black pointer-events-none z-50"
          />
        )}
      </AnimatePresence>

    </div>
  );
}

export default AIBoot;