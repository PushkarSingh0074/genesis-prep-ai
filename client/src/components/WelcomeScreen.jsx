import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import GenesisOrb from "./GenesisOrb";


// Generated once at load so particles don't jump to new positions on every re-render
const rand = (n, base = 0) => base + Math.random() * n;
const makeParticles = (count, durBase, durRange) =>
  Array.from({ length: count }, () => ({
    size: `${rand(2, 1)}px`,
    left: `${rand(100)}%`,
    top: `${rand(100)}%`,
    dur: rand(durRange, durBase),
    delay: rand(5),
  }));
const STARS = makeParticles(120, 2, 5);
const GLOWS = makeParticles(18, 4, 3);
function WelcomeScreen() {
  const navigate = useNavigate();

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.15 },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { 
      opacity: 1, 
      y: 0, 
      transition: { duration: 0.5, ease: "easeOut" } 
    },
  };

  return (
    <motion.div
      animate={{
        backgroundPosition: [
          "50% 50%",
          "49% 51%",
          "50% 50%",
        ],
      }}
      transition={{
        duration: 20,
        repeat: Infinity,
        ease: "easeInOut",
      }}
      className="relative min-h-screen bg-[radial-gradient(circle_at_top,#0f172a_0%,#020617_45%,#000000_100%)] flex flex-col items-center justify-center text-center px-6 pt-8 pb-24 overflow-hidden"
    >
      
      {/* Dynamic Breathing Ambient Glow */}
      <motion.div
        animate={{
          scale: [1, 1.25, 1],
          opacity: [0.2, 0.45, 0.2],
        }}
        transition={{
          repeat: Infinity,
          duration: 8,
          ease: "easeInOut",
        }}
        className="absolute w-[700px] h-[700px] rounded-full bg-cyan-500/10 blur-[170px] pointer-events-none"
      />

      {/* High Density Matte Space Particle Starfield */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {STARS.map((st, i) => (
          <motion.div
            key={i}
            className="absolute rounded-full bg-white"
            style={{ width: st.size, height: st.size, left: st.left, top: st.top }}
            animate={{
              opacity: [0.15, 0.9, 0.15],
              scale: [1, 1.8, 1],
            }}
            transition={{
              duration: st.dur,
              repeat: Infinity,
              delay: st.delay,
            }}
          />
        ))}
      </div>

      {/* Isolated Ambient Large Highlights */}
      <div className="absolute inset-0 pointer-events-none">
        {GLOWS.map((st, i) => (
          <motion.div
            key={i}
            className="absolute rounded-full bg-cyan-300"
            style={{ width: "4px", height: "4px", left: st.left, top: st.top }}
            animate={{
              opacity: [0.2, 1, 0.2],
            }}
            transition={{
              duration: st.dur,
              repeat: Infinity,
              delay: st.delay,
            }}
          />
        ))}
      </div>

      {/* Main content wrapper */}
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="z-10 flex flex-col items-center max-w-5xl mx-auto"
      >
        
        {/* Tighter Spacing Below the Orb Component */}
        <motion.div
          variants={itemVariants}
          className="mb-8"
        >
          <GenesisOrb />
        </motion.div>

        {/* Premium Laptop-friendly Title Scaling */}
        <div className="flex flex-col items-center select-none tracking-tight font-bold">
          <motion.h1 
            variants={itemVariants}
            className="text-6xl md:text-7xl lg:text-8xl text-white"
          >
            Genesis
          </motion.h1>
          <motion.h2 
            variants={itemVariants}
            className="text-6xl md:text-7xl lg:text-8xl mt-1 text-cyan-300 drop-shadow-[0_0_35px_rgba(34,211,238,0.8)]"
          >
            Prep AI
          </motion.h2>
        </div>

        {/* Platform Purpose Tagline */}
        <motion.p
          variants={itemVariants}
          className="mt-5 text-2xl text-gray-300 font-light tracking-wide"
        >
          Master Every Interview with AI
        </motion.p>

        {/* Inline Process Node Breakouts */}
        <motion.div
          variants={itemVariants}
          className="mt-6 flex flex-wrap justify-center gap-6 text-gray-400 text-sm md:text-base font-medium select-none"
        >
          <span>Practice</span>
          <span className="text-cyan-500">•</span>
          <span>Analyze</span>
          <span className="text-cyan-500">•</span>
          <span>Improve</span>
          <span className="text-cyan-500">•</span>
          <span>Get Hired</span>
        </motion.div>

        {/* Action Row Elements with Tighter Spacing */}
        <motion.div
          variants={itemVariants}
          className="mt-10 flex flex-wrap justify-center gap-5 w-full"
        >
          <motion.button
            whileHover={{
              scale: 1.05,
              boxShadow: "0 0 25px rgba(6, 182, 212, 0.4)",
            }}
            whileTap={{ scale: 0.95 }}
            onClick={() => navigate("/register")}
            className="px-12 py-5 min-w-[220px] rounded-2xl bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-semibold shadow-lg shadow-cyan-500/10"
          >
            Create Account
          </motion.button>

          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => navigate("/login")}
            className="px-12 py-5 min-w-[220px] rounded-2xl border border-slate-700 bg-slate-900 text-white font-semibold hover:border-cyan-500 transition-colors duration-200"
          >
            Sign In
          </motion.button>
        </motion.div>

      </motion.div>
    </motion.div>
  );
}

export default WelcomeScreen;