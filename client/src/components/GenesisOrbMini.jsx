import { motion } from "framer-motion";

export default function GenesisOrbMini() {
  return (
    <div className="relative w-11 h-11 flex items-center justify-center">

      <motion.div
        animate={{ rotate: 360 }}
        transition={{
          repeat: Infinity,
          duration: 10,
          ease: "linear"
        }}
        className="absolute w-10 h-10 rounded-full border border-cyan-400/30"
      >
        <div className="absolute -top-1 left-1/2 -translate-x-1/2 w-2 h-2 rounded-full bg-cyan-300"/>
      </motion.div>

      <motion.div
        animate={{
          scale:[1,1.08,1]
        }}
        transition={{
          repeat:Infinity,
          duration:2
        }}
        className="w-5 h-5 rounded-full bg-gradient-to-br from-cyan-300 via-cyan-500 to-blue-700 shadow-[0_0_20px_rgba(34,211,238,.6)]"
      />

    </div>
  );
}