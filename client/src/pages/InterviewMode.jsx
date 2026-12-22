import { useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { FaMicrophone, FaKeyboard, FaArrowLeft } from "react-icons/fa";
import { Planet } from "../components/Logo";

function InterviewMode() {
  const navigate = useNavigate();
  const backRoute = "/dashboard";
  const glowRef = useRef(null);

  const selectMode = (mode) => {
    navigate("/interview-options", { state: { mode } });
  };

  const cardTransition = {
    duration: 0.15,
    ease: "easeOut",
  };

  useEffect(() => {
    let frame;

    const move = (e) => {
      if (frame) cancelAnimationFrame(frame);

      frame = requestAnimationFrame(() => {
        if (!glowRef.current) return;

        const x = (e.clientX / window.innerWidth - 0.5) * 16;
        const y = (e.clientY / window.innerHeight - 0.5) * 16;

        glowRef.current.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      });
    };

    window.addEventListener("mousemove", move, { passive: true });

    return () => {
      window.removeEventListener("mousemove", move);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div className="relative min-h-screen overflow-x-hidden bg-slate-950 flex flex-col justify-center items-center px-5 py-20 text-center">
      <div className="absolute top-4 left-4 sm:top-8 sm:left-8 z-20">
        <motion.button
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.4 }}
          whileHover={{ scale: 1.05, x: -3 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => navigate(backRoute)}
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-900/70 backdrop-blur-md border border-slate-700 text-gray-300 hover:text-white hover:border-cyan-500 transition duration-200"
        >
          <FaArrowLeft />
          Back
        </motion.button>
      </div>

      <motion.div
        ref={glowRef}
        animate={{
          scale: [1, 1.3, 1],
          opacity: [0.25, 0.55, 0.25],
        }}
        transition={{
          repeat: Infinity,
          duration: 8,
          ease: "easeInOut",
        }}
        className="absolute w-[400px] h-[400px] sm:w-[700px] sm:h-[700px] rounded-full bg-cyan-500/10 blur-[150px] pointer-events-none will-change-transform"
      />

      <motion.div
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ type: "spring", stiffness: 120 }}
      >
        <Planet size={typeof window !== "undefined" && window.innerWidth < 640 ? 280 : 400} />
      </motion.div>

      <motion.h1
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="text-white text-3xl sm:text-5xl font-bold mt-6 sm:mt-10"
      >
        Choose your <span className="text-shimmer">interview mode</span>
      </motion.h1>

      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.7 }}
        className="text-gray-400 mt-3 text-base sm:text-lg"
      >
        I want to start my AI interview
      </motion.p>

      <motion.div
        initial={{ opacity: 0, y: 120 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{
          delay: 0.8,
          type: "spring",
          stiffness: 120,
          damping: 14,
        }}
        className="flex w-full flex-col items-center gap-5 sm:w-auto sm:flex-row sm:gap-10 mt-8 sm:mt-16"
      >
        <motion.div
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              selectMode("voice");
            }
          }}
          whileHover={{ scale: 1.03, y: -8, transition: cardTransition }}
          whileTap={{ scale: 0.98, transition: { duration: 0.08 } }}
          onClick={() => selectMode("voice")}
          className="cursor-pointer bg-slate-900 border border-cyan-500 rounded-3xl p-8 w-full max-w-xs sm:w-80 shadow-xl hover:shadow-cyan-500/20 transition-shadow duration-150 will-change-transform focus:outline-none focus:ring-2 focus:ring-cyan-400"
        >
          <div className="w-20 h-20 rounded-full bg-gradient-to-r from-cyan-500 to-sky-400 flex items-center justify-center mx-auto">
            <FaMicrophone className="text-white text-3xl" />
          </div>

          <h2 className="text-white text-2xl font-bold text-center mt-8">
            Voice Interview
          </h2>

          <p className="text-gray-400 text-center mt-4 leading-7 text-sm">
            AI speaks every question.
            <br />
            Reply naturally using your voice.
          </p>

          <div className="mt-8 bg-cyan-500 text-center py-3 rounded-xl text-white font-semibold text-sm transition-colors duration-150 hover:bg-cyan-400">
            Recommended
          </div>
        </motion.div>

        <motion.div
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              selectMode("text");
            }
          }}
          whileHover={{ scale: 1.03, y: -8, transition: cardTransition }}
          whileTap={{ scale: 0.98, transition: { duration: 0.08 } }}
          onClick={() => selectMode("text")}
          className="cursor-pointer bg-slate-900 border border-purple-500 rounded-3xl p-8 w-full max-w-xs sm:w-80 shadow-xl hover:shadow-purple-500/20 transition-shadow duration-150 will-change-transform focus:outline-none focus:ring-2 focus:ring-purple-400"
        >
          <div className="w-20 h-20 rounded-full bg-gradient-to-r from-purple-500 to-pink-500 flex items-center justify-center mx-auto">
            <FaKeyboard className="text-white text-3xl" />
          </div>

          <h2 className="text-white text-2xl font-bold text-center mt-8">
            Text Interview
          </h2>

          <p className="text-gray-400 text-center mt-4 leading-7 text-sm">
            Read AI questions.
            <br />
            Answer by typing.
          </p>

          <div className="mt-8 bg-purple-500 text-center py-3 rounded-xl text-white font-semibold text-sm transition-colors duration-150 hover:bg-purple-400">
            Fast Mode
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
}

export default InterviewMode;
