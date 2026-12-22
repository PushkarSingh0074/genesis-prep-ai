// Genesis mark: a rounded tile with a "G" ring whose open end carries a spark.
export function LogoMark({ size = 36 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="gl-bg" x1="0" y1="0" x2="48" y2="48" gradientUnits="userSpaceOnUse">
          <stop stopColor="#22d3ee" />
          <stop offset="1" stopColor="#2563eb" />
        </linearGradient>
      </defs>
      <rect width="48" height="48" rx="14" fill="url(#gl-bg)" />
      <path d="M33.5 17.5A11.5 11.5 0 1 0 35 24h-10" stroke="#fff" strokeWidth="4.2" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="33.5" cy="17.5" r="2.6" fill="#fff" />
    </svg>
  );
}

export default function Logo({ size = 36, text = true, className = "" }) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <LogoMark size={size} />
      {text && (
        <span className="text-lg font-bold leading-none tracking-tight text-white">
          Genesis<span className="text-cyan-300"> Prep</span>
        </span>
      )}
    </span>
  );
}
