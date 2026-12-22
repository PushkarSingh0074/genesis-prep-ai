import { useId } from "react";

// A ringed planet with a moon. The surface bands drift (planet "revolves") and the moon orbits the ring.
// The moon is drawn twice, clipped to the half of the ring in front of / behind the planet, so it passes correctly behind it.
export function Planet({ size = 220, animated = true, tight = true, className = "" }) {
  const id = useId().replace(/:/g, "");
  const ringBack = "M10 200 A190 52 0 0 1 390 200";
  const ringFront = "M10 200 A190 52 0 0 0 390 200";
  const orbit = "M10 200 A190 52 0 1 1 390 200 A190 52 0 1 1 10 200";
  const moon = (
    <circle r="9" fill={`url(#${id}m)`}>
      {animated && <animateMotion dur="9s" repeatCount="indefinite" path={orbit} />}
      {!animated && <animateMotion dur="1s" path="M60 160" fill="freeze" />}
    </circle>
  );

  return (
    <svg width={size} height={tight ? size * 0.575 : size} viewBox={tight ? "0 85 400 230" : "0 0 400 400"} className={className} role="img" aria-label="Genesis planet">
      <defs>
        <radialGradient id={`${id}p`} cx="35%" cy="30%" r="80%">
          <stop offset="0" stopColor="#f0f9ff" />
          <stop offset="0.35" stopColor="#7dd3fc" />
          <stop offset="0.7" stopColor="#60a5fa" />
          <stop offset="1" stopColor="#1e293b" />
        </radialGradient>
        <radialGradient id={`${id}m`} cx="35%" cy="30%" r="80%">
          <stop offset="0" stopColor="#fff" />
          <stop offset="1" stopColor="#7dd3fc" />
        </radialGradient>
        <linearGradient id={`${id}r`} x1="0" x2="1">
          <stop offset="0" stopColor="#22d3ee" stopOpacity="0" />
          <stop offset="0.25" stopColor="#67e8f9" />
          <stop offset="0.75" stopColor="#a78bfa" />
          <stop offset="1" stopColor="#a78bfa" stopOpacity="0" />
        </linearGradient>
        <clipPath id={`${id}c`}><circle cx="200" cy="200" r="90" /></clipPath>
        <clipPath id={`${id}f`}><rect x="0" y="200" width="400" height="200" /></clipPath>
        <clipPath id={`${id}b`}><rect x="0" y="0" width="400" height="200" /></clipPath>
        <filter id={`${id}g`} x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="14" /></filter>
      </defs>

      {/* glow */}
      <circle cx="200" cy="200" r="100" fill="#22d3ee" opacity="0.45" filter={`url(#${id}g)`} />

      <g transform="rotate(-18 200 200)">
        {/* back half of ring + moon when behind the planet */}
        <path d={ringBack} fill="none" stroke={`url(#${id}r)`} strokeWidth="10" opacity="0.55" />
        <path d={ringBack} fill="none" stroke="#e0f2fe" strokeWidth="1.2" opacity="0.5" transform="translate(0 -9)" />
        <g clipPath={`url(#${id}b)`}>{moon}</g>

        {/* planet */}
        <circle cx="200" cy="200" r="90" fill={`url(#${id}p)`} />
        <g clipPath={`url(#${id}c)`} opacity="0.35">
          <g>
            {animated && <animateTransform attributeName="transform" type="translate" from="0 0" to="-180 0" dur="14s" repeatCount="indefinite" />}
            {[0, 1, 2].map((k) => (
              <g key={k} transform={`translate(${k * 180} 0)`}>
                <ellipse cx="90" cy="168" rx="120" ry="9" fill="#fff" opacity="0.5" />
                <ellipse cx="130" cy="205" rx="120" ry="14" fill="#3b82f6" opacity="0.5" />
                <ellipse cx="60" cy="238" rx="120" ry="8" fill="#fff" opacity="0.4" />
              </g>
            ))}
          </g>
        </g>
        <circle cx="200" cy="200" r="90" fill="none" stroke="#fff" strokeOpacity="0.15" />
        {/* terminator shadow */}
        <circle className="planet-shade" cx="200" cy="200" r="90" fill="#020617" opacity="0.35" clipPath={`url(#${id}c)`} transform="translate(34 24)" />

        {/* front half of ring + moon in front of the planet */}
        <path d={ringFront} fill="none" stroke={`url(#${id}r)`} strokeWidth="10" />
        <path d={ringFront} fill="none" stroke="#e0f2fe" strokeWidth="1.2" opacity="0.7" transform="translate(0 9)" />
        <g clipPath={`url(#${id}f)`}>{moon}</g>
      </g>
    </svg>
  );
}

export function LogoMark({ size = 36 }) {
  return <Planet size={size} animated={size > 30} tight={false} />;
}

export default function Logo({ size = 38, text = true, className = "" }) {
  return (
    <span className={`inline-flex items-center gap-2 ${className}`}>
      <LogoMark size={size} />
      {text && (
        <span className="text-lg font-bold leading-none tracking-tight text-white">
          Genesis<span className="text-cyan-300"> Prep</span>
        </span>
      )}
    </span>
  );
}
