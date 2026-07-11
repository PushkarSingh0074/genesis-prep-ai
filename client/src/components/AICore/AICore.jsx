import "./AICore.css";
import { useEffect, useRef } from "react";

import Rings from "./Rings";
import Smile from "./Smile";
import Particles from "./Particles";

function AICore({
  size = 260,
  state = "idle",
}) {
  const containerRef = useRef(null);

  useEffect(() => {
    let frame;

    const move = (e) => {
      if (frame) cancelAnimationFrame(frame);

      frame = requestAnimationFrame(() => {
        if (!containerRef.current) return;

        const x = (e.clientX / window.innerWidth - 0.5) * 16;
        const y = (e.clientY / window.innerHeight - 0.5) * 16;

        // ✅ Optimization 1: Switched to translate3d for hardware GPU layering acceleration
        containerRef.current.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      });
    };

    // ✅ Optimization 2: Appended passive configuration flag for high-frequency engine optimization
    window.addEventListener("mousemove", move, { passive: true });

    return () => {
      window.removeEventListener("mousemove", move);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className={`ai-container ${state}`}
      style={{
        width: size,
        height: size,
      }}
    >
      <div className="glass-bg" />

      <div className="ai-glow" />

      <div className="ai-pulse" />

      <div className="ai-scanner" />

      <div className="neon-border" />

      <Particles state={state} />

      <Rings state={state} />

      <div className="ai-core" />

      <Smile state={state} />
    </div>
  );
}

export default AICore;