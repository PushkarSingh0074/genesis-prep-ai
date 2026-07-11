import { useNavigate } from "react-router-dom";
import {
  FaAmazon,
  FaGoogle,
  FaMicrosoft,
  FaChevronRight,
  FaClock,
  FaStar,
} from "react-icons/fa";

function RecentSession({
  id,
  company,
  topic,
  score,
  time,
  difficulty,
  mode,
}) {
  const navigate = useNavigate();

  // Condition 4: Substring matching logic for premium dynamic fallback states
  const getCompany = () => {
    const lower = (company || "").toLowerCase();

    if (lower.includes("amazon")) {
      return {
        icon: <FaAmazon className="text-orange-400 text-2xl" />,
        border: "border-orange-500/20",
        bg: "bg-orange-500/10",
      };
    }
    if (lower.includes("google")) {
      return {
        icon: <FaGoogle className="text-blue-400 text-2xl" />,
        border: "border-blue-500/20",
        bg: "bg-blue-500/10",
      };
    }
    if (lower.includes("microsoft")) {
      return {
        icon: <FaMicrosoft className="text-cyan-400 text-2xl" />,
        border: "border-cyan-500/20",
        bg: "bg-cyan-500/10",
      };
    }

    return {
      icon: null,
      border: "border-slate-800",
      bg: "bg-slate-900",
    };
  };

  // Condition 5: Interactive contextual class names for quick scanning
  const getScoreColor = (val) => {
    if (val >= 90) return "text-emerald-400";
    if (val >= 75) return "text-blue-400";
    if (val >= 60) return "text-orange-400";
    return "text-red-400";
  };

  const companyData = getCompany();
  const scoreStyle = getScoreColor(score);

  return (
    <div
      onClick={() => navigate(`/results/${id}`)}
      className={`
        group
        flex
        items-center
        justify-between
        rounded-2xl
        border
        ${companyData.border}
        bg-slate-900
        px-5
        py-4
        mb-3
        transition-all
        duration-300
        cursor-pointer
        hover:-translate-y-1
        hover:bg-slate-800
        hover:border-cyan-500/40
        hover:shadow-lg
        hover:shadow-cyan-500/20
      `}
    >
      {/* Left Column Content Section */}
      <div className="flex items-center gap-4">
        <div
          className={`
            w-12
            h-12
            rounded-xl
            flex
            items-center
            justify-center
            ${companyData.bg}
          `}
        >
          {companyData.icon}
        </div>

        <div>
          <h3 className="text-white font-semibold">
            {company}
          </h3>

          {/* Condition 3: Rich composite string parameters rendering */}
          <p className="text-sm text-gray-400">
            {topic}
            {difficulty && (
              <>
                {" • "}
                {difficulty}
              </>
            )}
            {mode && (
              <>
                {" • "}
                {mode}
              </>
            )}
          </p>
        </div>
      </div>

      {/* Right Column Content Section */}
      <div className="flex items-center gap-6">
        <div className="text-right">
          <div className={`flex items-center justify-end gap-1 ${scoreStyle}`}>
            <FaStar className="text-sm" />
            <span className="font-semibold">
              {score}
            </span>
          </div>

          <div className="flex items-center justify-end gap-1 mt-1 text-xs text-gray-500">
            <FaClock />
            <span>{time}</span>
          </div>
        </div>

        <FaChevronRight
          className="
            text-gray-500
            transition-transform
            duration-300
            group-hover:translate-x-1
          "
        />
      </div>
    </div>
  );
}

export default RecentSession;