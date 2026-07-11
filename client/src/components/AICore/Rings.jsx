import { motion } from "framer-motion";

const ringData = [
  {
    size: 180,
    color: "#38bdf8",
    border: 2,
    duration: 18,
    reverse: false,
  },
  {
    size: 150,
    color: "#67e8f9",
    border: 2,
    duration: 14,
    reverse: true,
  },
  {
    size: 120,
    color: "#22d3ee",
    border: 1.5,
    duration: 10,
    reverse: false,
  },
  {
    size: 90,
    color: "#93c5fd",
    border: 1.5,
    duration: 7,
    reverse: true,
  },
];

function Rings({ state }) {
  let speedMultiplier = 1;

  switch (state) {
    case "thinking":
      speedMultiplier = 0.6;
      break;

    case "speaking":
      speedMultiplier = 0.35;
      break;

    case "listening":
      speedMultiplier = 0.45;
      break;

    case "loading":
      speedMultiplier = 0.2;
      break;

    default:
      speedMultiplier = 1;
  }

  return (
    <>
      {ringData.map((ring, index) => (
        <motion.div
          key={index}
          className="ai-ring"
          style={{
            width: ring.size,
            height: ring.size,
            border: `${ring.border}px solid ${ring.color}`,
            boxShadow: `0 0 20px ${ring.color}`,
          }}
          animate={{
            rotate: ring.reverse ? -360 : 360,
          }}
          transition={{
            repeat: Infinity,
            ease: "linear",
            duration: ring.duration * speedMultiplier,
          }}
        />
      ))}
    </>
  );
}

export default Rings;