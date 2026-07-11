import {
  FaChartBar,
  FaStar,
  FaTrophy,
  FaFire,
} from "react-icons/fa";

function StatsCard({
  title,
  value,
  subtitle,
  className = "",
}) {
  const getCardData = () => {
    switch (title) {
      case "Interviews Taken":
        return {
          icon: FaChartBar,
          iconColor: "text-cyan-400",
          border: "border-cyan-500/20",
          iconBorder: "border-cyan-500/20",
          iconBg: "bg-cyan-500/10",
          glow: "bg-cyan-500/10",
          accent: "bg-cyan-400",
          hoverBorder: "hover:border-cyan-500/40",
          hoverShadow: "hover:shadow-cyan-500/5",
        };

      case "Average Score":
        return {
          icon: FaStar,
          iconColor: "text-yellow-400",
          border: "border-yellow-500/20",
          iconBorder: "border-yellow-500/20",
          iconBg: "bg-yellow-500/10",
          glow: "bg-yellow-500/10",
          accent: "bg-yellow-400",
          hoverBorder: "hover:border-yellow-500/40",
          hoverShadow: "hover:shadow-yellow-500/5",
        };

      case "Best Score":
        return {
          icon: FaTrophy,
          iconColor: "text-emerald-400",
          border: "border-emerald-500/20",
          iconBorder: "border-emerald-500/20",
          iconBg: "bg-emerald-500/10",
          glow: "bg-emerald-500/10",
          accent: "bg-emerald-400",
          hoverBorder: "hover:border-emerald-500/40",
          hoverShadow: "hover:shadow-emerald-500/5",
        };

      case "Current Streak":
        return {
          icon: FaFire,
          iconColor: "text-orange-400",
          border: "border-orange-500/20",
          iconBorder: "border-orange-500/20",
          iconBg: "bg-orange-500/10",
          glow: "bg-orange-500/10",
          accent: "bg-orange-400",
          hoverBorder: "hover:border-orange-500/40",
          hoverShadow: "hover:shadow-orange-500/5",
        };

      default:
        return {
          icon: FaChartBar,
          iconColor: "text-slate-400",
          border: "border-slate-800",
          iconBorder: "border-slate-700",
          iconBg: "bg-slate-800",
          glow: "bg-slate-500/10",
          accent: "bg-slate-500",
          hoverBorder: "hover:border-slate-700",
          hoverShadow: "",
        };
    }
  };

  const data = getCardData();
  const Icon = data.icon;

  return (
    <div
      className={`
        group
        relative
        min-h-[170px]
        min-w-0
        overflow-hidden
        rounded-2xl
        border
        ${data.border}
        bg-slate-900/90
        p-6
        transition-all
        duration-300
        hover:-translate-y-1
        ${data.hoverBorder}
        hover:shadow-2xl
        ${data.hoverShadow}
        ${className}
      `}
    >
      {/* Left Accent */}

      <div
        className={`
          absolute
          left-0
          top-0
          h-full
          w-[3px]
          ${data.accent}
        `}
      />

      {/* Background Glow */}

      <div
        className={`
          absolute
          -right-16
          -top-16
          h-44
          w-44
          rounded-full
          blur-3xl
          opacity-70
          transition-all
          duration-500
          group-hover:scale-125
          ${data.glow}
        `}
      />

      {/* Header */}

      <div className="relative z-10 flex items-start justify-between gap-4">
        <p className="text-sm font-medium text-slate-400">
          {title}
        </p>

        <div
          className={`
            flex
            h-12
            w-12
            shrink-0
            items-center
            justify-center
            rounded-xl
            border
            ${data.iconBorder}
            ${data.iconBg}
            transition-transform
            duration-300
            group-hover:scale-105
          `}
        >
          <Icon className={`text-xl ${data.iconColor}`} />
        </div>
      </div>

      {/* Value */}

      <div className="relative z-10 mt-5">
        <h2 className="text-4xl font-bold tracking-tight text-white">
          {value}
        </h2>

        {subtitle && (
          <p className="mt-3 text-sm font-medium text-slate-500">
            {subtitle}
          </p>
        )}
      </div>

      {/* Bottom Accent */}

      <div
        className={`
          absolute
          bottom-0
          left-0
          h-[2px]
          w-0
          ${data.accent}
          transition-all
          duration-500
          group-hover:w-full
        `}
      />
    </div>
  );
}

export default StatsCard;