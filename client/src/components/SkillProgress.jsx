import {
  FaArrowUp,
  FaCheckCircle,
  FaExclamationCircle,
} from "react-icons/fa";

function SkillProgress({
  topic,
  value,
  color,
}) {

  const getStatus = () => {

    if (value >= 90) {
      return {
        text: "Excellent",
        icon: <FaCheckCircle />,
      };
    }

    if (value >= 75) {
      return {
        text: "Good",
        icon: <FaArrowUp />,
      };
    }

    return {
      text: "Needs Practice",
      icon: <FaExclamationCircle />,
    };

  };

  const status = getStatus();

  return (

    <div
      className="
      rounded-2xl
      border
      border-slate-800
      bg-slate-900
      p-5
      transition-all
      duration-300
      hover:-translate-y-1
      hover:border-cyan-500/30
      hover:shadow-lg
      hover:shadow-cyan-500/10
      "
    >

      {/* Header */}

      <div className="flex justify-between items-start">

        <div>

          <p className="text-gray-400 text-sm">
            {topic}
          </p>

          <h2 className={`text-4xl font-bold mt-2 ${color}`}>
            {value}%
          </h2>

        </div>

        <div className={`${color} text-xl`}>

          {status.icon}

        </div>

      </div>

      {/* Progress */}

      <div className="mt-5 w-full h-3 rounded-full bg-slate-800 overflow-hidden">

        <div
          className={`h-full rounded-full ${color.replace("text", "bg")}`}
          style={{
            width: `${value}%`,
          }}
        />

      </div>

      {/* Footer */}

      <div className="mt-4 flex justify-between items-center">

        <span className={`${color} text-sm font-medium`}>
          {status.text}
        </span>

        <span className="text-gray-500 text-xs">
          Target 100%
        </span>

      </div>

    </div>

  );

}

export default SkillProgress;