import { motion } from "framer-motion";

const particles = Array.from({ length: 70 }, (_, i) => ({
  id: i,
  size: Math.random() * 6 + 2,
  top: Math.random() * 100,
  left: Math.random() * 100,
  delay: Math.random() * 3,
  duration: Math.random() * 6 + 4,
}));

function Particles({ state }) {
  let scale = 1;

  switch (state) {
    case "thinking":
      scale = 1.2;
      break;

    case "listening":
      scale = 1.3;
      break;

    case "speaking":
      scale = 1.45;
      break;

    case "loading":
      scale = 1.6;
      break;

    default:
      scale = 1;
  }

  return (
    <>
      {particles.map((particle) => (
        <motion.div
          key={particle.id}
          className="ai-particle"
          style={{
            width: particle.size,
            height: particle.size,
            top: `${particle.top}%`,
            left: `${particle.left}%`,
          }}
          animate={{
            y: [-8, 8, -8],
            x: [-5, 5, -5],
            scale: [1, scale, 1],
            opacity: [0.3, 1, 0.3],
          }}
          transition={{
            repeat: Infinity,
            duration: particle.duration,
            delay: particle.delay,
            ease: "easeInOut",
          }}
        />
      ))}
    </>
  );
}

export default Particles;