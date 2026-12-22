import { useState, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import toast from "react-hot-toast";
import { FaEye, FaDownload, FaTrash, FaFileAlt, FaFilter, FaTimes } from "react-icons/fa";

import Sidebar from "../components/Sidebar";
import Topbar from "../components/Topbar";

import { confirmAction } from "../components/ConfirmDialog";
function History() {
  const navigate = useNavigate();

  const [interviews, setInterviews] = useState([]);
  const [loading, setLoading] = useState(true);
  
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState({
    company: "All",
    type: "All",
    score: "All",
    mode: "All",
    status: "All",
  });

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) {
          navigate("/login");
          return;
        }

        const res = await axios.get(
          `${import.meta.env.VITE_API_URL}/api/results/history/all`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        setInterviews(res.data.interviews || []);
      } catch (err) {
        if (err.response?.status === 401) {
          localStorage.removeItem("token");
          navigate("/login");
          return;
        }
        console.error("History engine tracking exception:", err.message);
        toast.error("Failed to recover historical session logs.");
      } finally {
        setLoading(false);
      }
    };

    fetchHistory();
  }, [navigate]);

  const formatDuration = (totalSeconds = 0) => {
    if (!totalSeconds || isNaN(totalSeconds)) return "0m 0s";
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${mins}m ${secs}s`;
  };

  const dynamicCompanies = useMemo(() => {
    const uniqueCompanies = new Set(interviews.map((i) => i.company).filter(Boolean));
    return ["All", ...Array.from(uniqueCompanies)];
  }, [interviews]);

  const dynamicInterviewTypes = useMemo(() => {
    const uniqueTypes = new Set(interviews.map((i) => i.interviewType).filter(Boolean));
    const list = ["All", ...Array.from(uniqueTypes)];
    
    if (interviews.some((i) => i.resumeBased) && !list.includes("Resume Based")) {
      list.push("Resume Based");
    }
    return list;
  }, [interviews]);

  const filtered = useMemo(() => {
    return interviews.filter((item) => {
      if (filters.company !== "All" && item.company !== filters.company) return false;

      if (filters.type !== "All") {
        if (filters.type === "Resume Based" && !item.resumeBased) return false;
        if (filters.type !== "Resume Based" && item.interviewType !== filters.type) return false;
      }

      if (filters.score !== "All") {
        const currentScore = item.overallScore || 0;
        if (filters.score === "90+" && currentScore < 90) return false;
        if (filters.score === "80+" && (currentScore < 80 || currentScore >= 90)) return false;
        if (filters.score === "70+" && (currentScore < 70 || currentScore >= 80)) return false;
        if (filters.score === "Below 70" && currentScore >= 70) return false;
      }

      if (filters.mode !== "All" && item.mode?.toLowerCase() !== filters.mode.toLowerCase()) return false;

      if (filters.status !== "All") {
        const currentStatus = item.status || "Completed"; 
        if (currentStatus.toLowerCase() !== filters.status.toLowerCase()) return false;
      }

      return true;
    });
  }, [interviews, filters]);

  const hasActiveFilters = useMemo(() => {
    return Object.values(filters).some((value) => value !== "All");
  }, [filters]);

  const removeFilterKey = (key) => {
    setFilters((prev) => ({ ...prev, [key]: "All" }));
  };

  const clearAllFilters = () => {
    setFilters({
      company: "All",
      type: "All",
      score: "All",
      mode: "All",
      status: "All",
    });
  };

  if (loading) {
    return (
      <div className="flex h-screen bg-slate-950 overflow-hidden animate-pulse">
        <div className="w-64 h-full bg-slate-950/40 border-r border-slate-900 hidden md:block" />
        <div className="flex-1 flex flex-col p-4 sm:p-8 space-y-8 overflow-y-auto">
          <div className="flex justify-between items-center">
            <div className="space-y-3">
              <div className="h-10 w-64 bg-slate-800 rounded-xl" />
              <div className="h-5 w-48 bg-slate-800/60 rounded-lg" />
            </div>
            <div className="h-12 w-48 bg-slate-800 rounded-xl" />
          </div>
          <div className="h-96 w-full bg-slate-900 border border-slate-800 rounded-2xl" />
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-slate-950">
      <Sidebar />

      <div className="flex-1 flex flex-col overflow-hidden max-md:pb-16">
        <Topbar />

        <div className="flex-1 overflow-y-auto p-4 sm:p-8 space-y-6">

          <div>
            <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
              Interview <span className="text-shimmer">history</span>
            </h2>
            <p className="mt-2 text-slate-400">
              {interviews.length > 0
                ? `${interviews.length} session${interviews.length === 1 ? "" : "s"} so far. Open one to see the full report.`
                : "Your finished sessions will appear here."}
            </p>
          </div>

          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div className="w-full sm:w-auto flex justify-end">
              <button
                onClick={() => setShowFilters(!showFilters)}
                className={`flex items-center gap-2.5 rounded-xl border px-5 py-3 text-sm font-semibold transition tracking-wide ${
                  showFilters || hasActiveFilters
                    ? "bg-cyan-500/10 border-cyan-500/40 text-cyan-400"
                    : "bg-slate-900 border-slate-800 text-white hover:bg-slate-800"
                }`}
              >
                <FaFilter className="text-xs" />
                <span>Filters</span>
                {hasActiveFilters && (
                  <span className="ml-1 px-1.5 py-0.5 rounded-md bg-cyan-500 text-slate-950 font-mono text-[10px] font-bold">
                    {Object.values(filters).filter(v => v !== "All").length}
                  </span>
                )}
              </button>
            </div>
          </div>

          {showFilters && (
            <div className="rounded-2xl border border-slate-800/80 bg-slate-900/60 p-6 shadow-2xl backdrop-blur-md animate-fadeIn">
              <div className="flex justify-between items-center mb-5 border-b border-slate-800/50 pb-3">
                <h3 className="text-white font-bold tracking-wide text-base">Filters</h3>
                {hasActiveFilters && (
                  <button
                    onClick={clearAllFilters}
                    className="text-xs font-semibold text-red-400 hover:text-red-300 transition uppercase tracking-wider"
                  >
                    Clear All
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 lg:grid-cols-5">
                <div className="flex flex-col gap-2">
                  <label className="text-gray-400 text-xs font-medium">Company</label>
                  <select
                    value={filters.company}
                    onChange={(e) => setFilters({ ...filters, company: e.target.value })}
                    className="bg-slate-950 border border-slate-800 rounded-xl p-3 text-sm text-gray-300 outline-none hover:border-slate-700 transition cursor-pointer"
                  >
                    {dynamicCompanies.map((company) => (
                      <option key={company} value={company}>
                        {company === "All" ? "All Companies" : company}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex flex-col gap-2">
                  <label className="text-gray-400 text-xs font-medium">Track</label>
                  <select
                    value={filters.type}
                    onChange={(e) => setFilters({ ...filters, type: e.target.value })}
                    className="bg-slate-950 border border-slate-800 rounded-xl p-3 text-sm text-gray-300 outline-none hover:border-slate-700 transition cursor-pointer"
                  >
                    {dynamicInterviewTypes.map((type) => (
                      <option key={type} value={type}>
                        {type === "All" ? "All tracks" : type}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex flex-col gap-2">
                  <label className="text-gray-400 text-xs font-medium">Score</label>
                  <select
                    value={filters.score}
                    onChange={(e) => setFilters({ ...filters, score: e.target.value })}
                    className="bg-slate-950 border border-slate-800 rounded-xl p-3 text-sm text-gray-300 outline-none hover:border-slate-700 transition cursor-pointer"
                  >
                    <option value="All">All scores</option>
                    <option value="90+">🎯 Top-Tier (90+)</option>
                    <option value="80+">💪 Excellent (80-89)</option>
                    <option value="70+">👍 Competent (70-79)</option>
                    <option value="Below 70">⚠️ Developing (&lt; 70)</option>
                  </select>
                </div>

                <div className="flex flex-col gap-2">
                  <label className="text-gray-400 text-xs font-medium">Mode</label>
                  <select
                    value={filters.mode}
                    onChange={(e) => setFilters({ ...filters, mode: e.target.value })}
                    className="bg-slate-950 border border-slate-800 rounded-xl p-3 text-sm text-gray-300 outline-none hover:border-slate-700 transition cursor-pointer"
                  >
                    <option value="All">All Formats</option>
                    <option value="Voice">🎤 Voice Input</option>
                    <option value="Text">⌨️ Text Input</option>
                  </select>
                </div>

                <div className="flex flex-col gap-2">
                  <label className="text-gray-400 text-xs font-medium">Status</label>
                  <select
                    value={filters.status}
                    onChange={(e) => setFilters({ ...filters, status: e.target.value })}
                    className="bg-slate-950 border border-slate-800 rounded-xl p-3 text-sm text-gray-300 outline-none hover:border-slate-700 transition cursor-pointer"
                  >
                    <option value="All">All statuses</option>
                    <option value="Completed">Completed</option>
                    <option value="Cancelled">Cancelled</option>
                  </select>
                </div>
              </div>
            </div>
          )}

          {hasActiveFilters && (
            <div className="flex gap-2 flex-wrap items-center bg-slate-900/30 border border-slate-800/50 p-3 rounded-xl">
              <span className="text-gray-500 text-xs font-semibold uppercase tracking-wider px-1">Active Blocks:</span>
              {Object.entries(filters).map(([key, value]) => {
                if (value === "All") return null;
                return (
                  <div
                    key={key}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-xs font-medium text-cyan-300"
                  >
                    <span className="text-cyan-500/60 capitalize font-medium">{key}:</span>
                    <span className="font-semibold">{value}</span>
                    <button
                      onClick={() => removeFilterKey(key)}
                      className="hover:bg-cyan-500/20 rounded-full p-0.5 text-cyan-400 transition"
                    >
                      <FaTimes className="text-[10px]" />
                    </button>
                  </div>
                );
              })}
              <button
                onClick={clearAllFilters}
                className="text-xs font-bold text-gray-400 hover:text-white transition ml-auto px-2"
              >
                Reset All
              </button>
            </div>
          )}

          <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-2xl">
            {interviews.length === 0 ? (
              <div className="py-16 flex flex-col items-center justify-center">
                <FaFileAlt className="text-5xl text-slate-800 mb-5" />
                <h2 className="text-2xl text-white font-semibold">No Sessions Logged</h2>
                <p className="text-slate-500 mt-2 text-sm">
                  Complete your first automated loop to map analytical progression timelines.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full sm:min-w-[800px] border-collapse">
                  <thead className="bg-slate-950/40 border-b border-slate-800">
                    <tr>
                      <th className="text-left p-3 sm:p-5 text-gray-400 text-sm font-semibold tracking-wider">Interview</th>
                      <th className="hidden sm:table-cell text-left p-3 sm:p-5 text-gray-400 text-sm font-semibold tracking-wider">Type</th>
                      <th className="text-left p-3 sm:p-5 text-gray-400 text-sm font-semibold tracking-wider">Score</th>
                      <th className="hidden sm:table-cell text-left p-5 text-gray-400 text-sm font-semibold tracking-wider">Duration</th>
                      <th className="hidden sm:table-cell text-left p-5 text-gray-400 text-sm font-semibold tracking-wider">Date</th>
                      <th className="text-center p-3 sm:p-5 text-gray-400 text-sm font-semibold tracking-wider">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60">
                    {filtered.map((item, index) => (
                      <tr
                        key={item._id || index}
                        className="hover:bg-slate-800/40 transition-colors duration-200"
                      >
                        <td className="p-3 sm:p-5">
                          <div className="flex flex-col gap-2">
                            <span className="text-white font-semibold text-base">{item.company || "General Session"}</span>
                            <div className="flex flex-wrap gap-1.5 mt-0.5">
                              <span className={`inline-flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-md font-bold uppercase tracking-wider ${
                                item.mode === "voice" ? "bg-cyan-500/10 text-cyan-400 border border-cyan-500/20" : "bg-slate-800 text-gray-400"
                              }`}>
                                {item.mode === "voice" ? "🎤 voice" : "⌨️ text"}
                              </span>
                              {item.resumeBased && (
                                <span className="inline-flex items-center text-[10px] bg-purple-500/10 text-purple-400 border border-purple-500/20 px-2 py-0.5 rounded-md font-bold uppercase tracking-wider">
                                  Resume Context
                                </span>
                              )}
                              <span className={`text-[10px] px-2 py-0.5 rounded-md font-bold uppercase tracking-wider ${
                                item.difficulty === "Hard" ? "bg-red-500/10 text-red-400" : item.difficulty === "Medium" ? "bg-yellow-500/10 text-yellow-400" : "bg-emerald-500/10 text-emerald-400"
                              }`}>
                                {item.difficulty || "Medium"}
                              </span>
                              <span className={`text-[10px] px-2 py-0.5 rounded-md font-bold uppercase tracking-wider ${
                                item.status === "Cancelled" ? "bg-slate-800 text-red-400 border border-red-500/10" : "bg-emerald-500/10 text-emerald-400"
                              }`}>
                                {item.status || "Completed"}
                              </span>
                            </div>
                          </div>
                        </td>

                        <td className="hidden sm:table-cell p-5 text-gray-300 text-sm font-medium">
                          <div className="flex flex-col">
                            <span>{item.interviewType}</span>
                            <span className="text-gray-500 text-xs mt-1">{item.questionCount || 0} Questions</span>
                          </div>
                        </td>

                        <td className="p-3 sm:p-5">
                          <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold font-mono tracking-wide ${
                            item.overallScore >= 80 ? "bg-emerald-500/15 text-emerald-400 border border-emerald-500/20" : item.overallScore >= 60 ? "bg-cyan-500/15 text-cyan-400 border border-cyan-500/20" : "bg-red-500/15 text-red-400 border border-red-500/20"
                          }`}>
                            ⭐ {item.overallScore ?? 0}
                          </span>
                        </td>

                        <td className="hidden sm:table-cell p-5 text-gray-300 text-sm font-mono font-medium">
                          {formatDuration(item.duration)}
                        </td>

                        <td className="hidden sm:table-cell p-5 text-gray-400 text-sm font-medium">
                          {item.createdAt 
                            ? new Date(item.createdAt).toLocaleDateString("en-IN", {
                                day: "2-digit",
                                month: "short",
                                year: "numeric",
                              }) 
                            : "-"}
                        </td>

                        <td className="p-3 sm:p-5">
                          <div className="flex justify-center gap-3 items-center">
                            <button
                              onClick={() => navigate("/results", { state: { interviewId: item._id } })}
                              className="p-2.5 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-cyan-400 hover:text-cyan-300 border border-slate-700/60 transition duration-150"
                              title="View Deep Analytics"
                            >
                              <FaEye className="text-sm" />
                            </button>

                            <button 
                              onClick={() => navigate("/results", { state: { interviewId: item._id, autoDownload: true } })}
                              className="p-2.5 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-emerald-400 hover:text-emerald-300 border border-slate-700/60 transition duration-150" 
                              title="Export PDF Report"
                            >
                              <FaDownload className="text-sm" />
                            </button>

                            <button
                              onClick={async () => {
                                if (!(await confirmAction(`Delete your ${item.company || "interview"} session and its report? This cannot be undone.`, "Delete"))) return;

                                try {
                                  const token = localStorage.getItem("token");
                                  await axios.delete(
                                    `${import.meta.env.VITE_API_URL}/api/results/${item._id}`,
                                    {
                                      headers: {
                                        Authorization: `Bearer ${token}`,
                                      },
                                    }
                                  );

                                  setInterviews((prev) => prev.filter((i) => i._id !== item._id));
                                  toast.success("Interview report deleted successfully.");
                                } catch (err) {
                                  if (err.response?.status === 401) {
                                    localStorage.removeItem("token");
                                    navigate("/login");
                                    return;
                                  }
                                  console.error(err);
                                  toast.error("Failed to delete interview.");
                                }
                              }}
                              className="p-2.5 rounded-xl bg-slate-800/80 hover:bg-red-950/40 border border-slate-700/60 hover:border-red-900/50 text-red-400 transition duration-150"
                              title="Delete Session Log"
                            >
                              <FaTrash className="text-sm" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}

                    {filtered.length === 0 && interviews.length > 0 && (
                      <tr>
                        <td colSpan="6" className="py-12 text-center text-slate-500 bg-slate-950/20 text-sm font-medium">
                          No sessions match these filters.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          <div className="flex justify-between items-center px-1">
            <p className="text-gray-500 text-xs font-semibold uppercase tracking-wider">
              Showing {filtered.length} of {interviews.length} sessions
            </p>
          </div>

        </div>
      </div>
    </div>
  );
}

export default History;