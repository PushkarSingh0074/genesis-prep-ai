import { useNavigate } from "react-router-dom";
import {
  FaBrain,
  FaChevronRight,
  FaArrowTrendUp,
} from "react-icons/fa6";

function AIRecommendations({ insights = [] }) {
  const navigate = useNavigate();

  const getAction = (recommendation) => {
    const text = recommendation.toLowerCase();

    if (text.includes("resume")) {
      return {
        page: "/profile",
        title: "Resume Improvement",
        improvement: "+15%",
      };
    }

    if (text.includes("technical")) {
      return {
        page: "/interview-options",
        title: "Technical Interview",
        improvement: "+12%",
      };
    }

    if (
      text.includes("operating") ||
      text.includes("os")
    ) {
      return {
        page: "/analytics",
        title: "Operating Systems",
        improvement: "+8%",
      };
    }

    if (text.includes("confidence")) {
      return {
        page: "/interview-options",
        title: "Mock Interview",
        improvement: "+10%",
      };
    }

    return {
      page: "/analytics",
      title: "View Analytics",
      improvement: "+5%",
    };
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">

      {/* Header */}

      <div className="flex items-center gap-3 mb-5">

        <div className="w-11 h-11 rounded-xl bg-cyan-500/15 flex items-center justify-center">
          <FaBrain className="text-cyan-400 text-xl" />
        </div>

        <div>
          <h2 className="text-white text-lg font-semibold">
            AI Coach
          </h2>

          <p className="text-xs text-gray-500">
            Personalized recommendations
          </p>
        </div>

      </div>

      <div className="space-y-3">

        {insights.length === 0 ? (
          <div className="rounded-xl bg-slate-800 p-5 text-center text-gray-400 text-sm">
            No recommendations available yet.
          </div>
        ) : (
          insights.map((recommendation, index) => {
            const action = getAction(recommendation);

            return (
              <div
                key={index}
                onClick={() => navigate(action.page)}
                className="
                  group
                  bg-slate-800
                  rounded-xl
                  p-3
                  hover:bg-slate-700
                  transition
                  cursor-pointer
                "
              >
                <div className="flex justify-between items-center">

                  <div>

                    <h3 className="text-white text-sm font-semibold">
                      {action.title}
                    </h3>

                    <p className="text-gray-400 text-xs mt-1">
                      {recommendation}
                    </p>

                  </div>

                  <FaChevronRight
                    className="
                      text-gray-500
                      group-hover:text-cyan-400
                      group-hover:translate-x-1
                      transition
                    "
                  />

                </div>

                <div className="mt-3 flex justify-between items-center">

                  <span className="text-xs text-gray-500">
                    Estimated Improvement
                  </span>

                  <span className="flex items-center gap-1 text-emerald-400 text-sm font-semibold">
                    <FaArrowTrendUp />
                    {action.improvement}
                  </span>

                </div>

              </div>
            );
          })
        )}

      </div>

    </div>
  );
}

export default AIRecommendations;