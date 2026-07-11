import { motion } from "framer-motion";

function GenesisOrb() {
  return (
    /* Floating assembly wrapper */
    <motion.div
      animate={{
        y: [0, -10, 0],
      }}
      transition={{
        duration: 5,
        repeat: Infinity,
        ease: "easeInOut",
      }}
    >
      {/* Scaled down wrapper frame with 3D perspective context */}
      <div 
        className="relative flex items-center justify-center w-[270px] h-[270px]"
        style={{ perspective: "1000px" }}
      >

        {/* Proportional Background Ambient Glow */}
        <motion.div
          animate={{
            scale: [1, 1.15, 1],
            opacity: [0.35, 0.65, 0.35],
          }}
          transition={{
            duration: 5,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          className="absolute w-48 h-48 rounded-full bg-cyan-500/20 blur-3xl pointer-events-none"
        />

        {/* Gyroscopic Wobble Ring 1 (Outer Orbit) */}
        <motion.div
          style={{ transform: "rotateX(72deg)" }}
          animate={{ 
            rotate: 360,
            rotateZ: [15, 25, 15]
          }}
          transition={{
            rotate: {
              duration: 18,
              repeat: Infinity,
              ease: "linear",
            },
            rotateZ: {
              duration: 6,
              repeat: Infinity,
              ease: "easeInOut",
            }
          }}
          className="absolute w-64 h-64 rounded-full border border-cyan-500/30"
        >
          <div className="absolute left-1/2 -translate-x-1/2 -top-2 w-4 h-4 rounded-full bg-cyan-400 shadow-[0_0_35px_rgba(34,211,238,0.8)]" />
        </motion.div>

        {/* Gyroscopic Wobble Ring 2 (Middle Orbit) */}
        <motion.div
          style={{ transform: "rotateX(65deg)" }}
          animate={{ 
            rotate: -360,
            rotateZ: [-45, -30, -45]
          }}
          transition={{
            rotate: {
              duration: 14,
              repeat: Infinity,
              ease: "linear",
            },
            rotateZ: {
              duration: 5,
              repeat: Infinity,
              ease: "easeInOut",
            }
          }}
          className="absolute w-[216px] h-[216px] rounded-full border border-blue-500/25"
        >
          <div className="absolute left-1/2 -translate-x-1/2 -top-1.5 w-3 h-3 rounded-full bg-blue-400 shadow-[0_0_35px_rgba(96,165,250,0.8)]" />
        </motion.div>

        {/* Gyroscopic Wobble Ring 3 (Inner Orbit) */}
        <motion.div
          style={{ transform: "rotateX(75deg)" }}
          animate={{ 
            rotate: 360,
            rotateZ: [60, 80, 60]
          }}
          transition={{
            rotate: {
              duration: 10,
              repeat: Infinity,
              ease: "linear",
            },
            rotateZ: {
              duration: 4,
              repeat: Infinity,
              ease: "easeInOut",
            }
          }}
          className="absolute w-[184px] h-[184px] rounded-full border border-purple-500/25"
        >
          <div className="absolute left-1/2 -translate-x-1/2 -top-1.5 w-3 h-3 rounded-full bg-purple-400 shadow-[0_0_35px_rgba(168,85,247,0.8)]" />
        </motion.div>

        {/* Center Glass Energy Sphere */}
        <motion.div
          animate={{
            scale: [1, 1.05, 1],
          }}
          transition={{
            duration: 3,
            repeat: Infinity,
          }}
          className="relative w-24 h-24 rounded-full bg-gradient-to-br from-cyan-300 via-cyan-500 to-blue-700 shadow-[0_0_100px_rgba(34,211,238,0.9)]"
        >
          {/* Glass Rim Outline */}
          <div className="absolute inset-0 rounded-full border border-white/15" />

          {/* Volumetric internal energy core layer */}
          <motion.div
            animate={{
              scale: [0.8, 1, 0.8],
              opacity: [0.3, 0.7, 0.3],
            }}
            transition={{
              duration: 4,
              repeat: Infinity,
              ease: "easeInOut"
            }}
            className="absolute inset-4 rounded-full bg-gradient-to-br from-white/40 via-cyan-200/20 to-transparent blur-[2px]"
          />

          {/* Inner Core Accent Ring */}
          <motion.div
            animate={{ rotate: 360 }}
            transition={{
              duration: 12,
              repeat: Infinity,
              ease: "linear",
            }}
            className="absolute inset-3 rounded-full border border-white/20"
          />

          {/* Core Hot Spot Blur */}
          <motion.div
            animate={{ opacity: [0.4, 0.8, 0.4] }}
            transition={{
              duration: 2,
              repeat: Infinity,
            }}
            className="absolute inset-6 rounded-full bg-white blur-sm"
          />

          {/* Diagonal glass specular reflection sweep */}
          <motion.div
            animate={{
              x: [-20, 20, -20],
              y: [-8, 8, -8],
              opacity: [0, 0.7, 0],
            }}
            transition={{
              duration: 3,
              repeat: Infinity,
              ease: "easeInOut"
            }}
            className="absolute top-2 left-4 w-6 h-10 bg-white/30 blur-md rotate-12 rounded-full"
          />
        </motion.div>

      </div>
    </motion.div>
  );
}

export default GenesisOrb;