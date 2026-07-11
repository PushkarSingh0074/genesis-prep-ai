import { useEffect, useState, useMemo, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import toast, { Toaster } from "react-hot-toast";
import { FaChartLine, FaSyncAlt, FaChartBar, FaFire, FaHeartbeat, FaAward } from "react-icons/fa";

import Sidebar from "../components/Sidebar";
import Topbar from "../components/Topbar";
import PerformanceChart from "../components/PerformanceChart";
import TopicChart from "../components/TopicChart";
import PiePerformance from "../components/PiePerformance";
import StatsCard from "../components/StatsCard";

function Analytics() {
  const navigate = useNavigate();
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const fetchAnalytics = useCallback(async (displaySpinner = false) => {
    if (displaySpinner) setIsRefreshing(true);
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        navigate("/login");
        return;
      }

      const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";
      const res = await axios.get(`${API_URL}/api/dashboard`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      
      setDashboardData(res.data);

      if (displaySpinner) {
        toast.success("Analytics updated");
      }
    } catch (err) {
      if (err.response?.status === 401) {
        localStorage.removeItem("token");
        navigate("/login");
        return;
      }
      console.error("Error retrieving analytics records:", err);
      
      if (displaySpinner) {
        toast.error("Unable to refresh analytics");
      } else {
        toast.error("Failed to load analytics telemetry.");
      }
    } finally {
      setLoading(false);
      setIsRefreshing(false);
    }
  }, [navigate]);

  useEffect(() => {
    fetchAnalytics();
  }, [fetchAnalytics]);

  const metrics = dashboardData?.metrics || {
    totalInterviews: 0,
    averageScore: 0,
    bestScore: 0,
    currentStreak: 0,
    readinessPercentage: 0,
    weakTopic: "N/A",
    interviewsThisWeek: 0
  };

  const topicPerformance = dashboardData?.skillMastery || [];
  const allInterviews = dashboardData?.allInterviews || [];
  const interviewDistribution = dashboardData?.interviewDistribution || [];
  const interviewPerformance = dashboardData?.interviewPerformance || [];
  const recommendations = dashboardData?.recommendations || [];

  const strongTopics = useMemo(() => {
    return topicPerformance.filter((t) => (t.value ?? 0) >= 75);
  }, [topicPerformance]);

  const weakTopics = useMemo(() => {
    return topicPerformance.filter((t) => (t.value ?? 0) < 75);
  }, [topicPerformance]);

  if (loading) {
    return (
      <div className="flex h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-black overflow-hidden select-none">
        <Sidebar />
        <div className="flex-1 flex flex-col min-h-0 animate-pulse">
          <Topbar />
          <div className="flex-1 overflow-y-auto p-8 space-y-8 pointer-events-none">
            <div className="h-12 w-1/3 bg-slate-800 rounded-xl" />
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {[...Array(4)].map((_, idx) => (
                <div key={idx} className="h-32 bg-slate-900 border border-slate-800 rounded-2xl p-5" />
              ))}
            </div>
            <div className="h-72 bg-slate-900 border border-slate-800 rounded-2xl" />
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="h-64 bg-slate-900 border border-slate-800 rounded-2xl" />
              <div className="h-64 bg-slate-900 border border-slate-800 rounded-2xl" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (metrics.totalInterviews === 0) {
    return (
      <div className="flex h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-black">
        <Sidebar />
        <div className="flex-1 flex flex-col min-h-0">
          <Topbar />
          <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
            <div className="w-24 h-24 rounded-3xl bg-slate-900 border border-slate-800 flex items-center justify-center mb-6 shadow-xl text-cyan-500">
              <FaChartBar className="text-4xl" />
            </div>
            <h1 className="text-3xl font-bold text-white tracking-tight">No Analytics Data Available</h1>
            <p className="text-gray-400 mt-3 max-w-md text-sm leading-relaxed">
              We track performance, score trends, topic distributions, and specific domain insights once your sessions conclude. Complete your first interview to populate these metrics!
            </p>
            <button
              onClick={() => navigate("/interview-options")}
              className="mt-8 px-6 py-3 rounded-xl bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 font-semibold text-white tracking-wide transition shadow-lg shadow-cyan-500/20"
            >
              Start First Mock Session
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-black">
      <Toaster position="top-right" reverseOrder={false} />
      <Sidebar />

      <div className="flex-1 flex flex-col min-h-0">
        <Topbar />

        <div className="flex-1 overflow-y-auto p-8 space-y-8">
          
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div className="flex items-center gap-3 w-full sm:w-auto ml-auto sm:ml-0 justify-end sm:justify-start">
              <button 
                onClick={() => fetchAnalytics(true)}
                disabled={isRefreshing}
                className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-800 hover:bg-slate-800 text-gray-300 hover:text-white text-sm font-semibold transition disabled:opacity-50"
              >
                <FaSyncAlt className={`text-xs ${isRefreshing ? "animate-spin" : ""}`} />
                <span>{isRefreshing ? "Refreshing..." : "Refresh"}</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 flex flex-col justify-between shadow-xl">
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-gray-400 text-sm font-medium">Interview Readiness</p>
                  <h2 className="text-3xl font-bold text-white font-mono mt-2">{metrics.readinessPercentage}%</h2>
                </div>
                <div className="p-2 bg-cyan-500/10 rounded-xl border border-cyan-500/20 text-cyan-400 text-sm">
                  <FaHeartbeat />
                </div>
              </div>
              <div className="mt-2">
                <p className={`text-xs font-semibold uppercase tracking-wider ${metrics.readinessPercentage >= 80 ? "text-emerald-400" : "text-yellow-400"}`}>
                  {metrics.readinessPercentage >= 80 ? "Excellent Profile" : "Needs Review"}
                </p>
                <div className="w-full h-1.5 bg-slate-950 rounded-full mt-3 overflow-hidden">
                  <div 
                    className="h-full rounded-full bg-gradient-to-r from-cyan-500 to-blue-500 transition-all duration-500" 
                    style={{ width: `${Math.min(Math.max(metrics.readinessPercentage, 0), 100)}%` }}
                  />
                </div>
              </div>
            </div>

            <StatsCard
              title="Average Score"
              value={`${Number(metrics.averageScore).toFixed(1)}%`}
              icon={<FaChartBar />}
              subtitle={`Top Score: ${metrics.bestScore}% 🔥`}
            />
            <StatsCard
              title="Interviews Taken"
              value={metrics.totalInterviews.toString()}
              icon={<FaAward />}
              subtitle={`This week: ${metrics.interviewsThisWeek || 0} runs`}
            />
            <StatsCard
              title="Current Streak"
              value={metrics.currentStreak.toString()}
              icon={<FaFire />}
              subtitle="Keep Practicing! 🔥"
            />
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl">
            <div>
              <h2 className="text-white text-xl font-semibold">Performance Trend</h2>
              <p className="text-gray-500 text-sm mt-1">Overall history mapping scores over time</p>
            </div>
            <div className="mt-6">
              {allInterviews.length > 0 ? (
                <PerformanceChart data={allInterviews} />
              ) : (
                <div className="h-64 flex flex-col items-center justify-center border border-dashed border-slate-800/80 rounded-xl text-gray-500 text-sm">
                  No performance history logged yet.
                </div>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl">
              <h2 className="text-white text-lg font-semibold mb-1">Average Score by Category</h2>
              <p className="text-gray-500 text-xs mb-5">Your score limits across targeted areas</p>
              {allInterviews.length > 0 ? (
                <TopicChart data={interviewPerformance} />
              ) : (
                <div className="h-64 flex items-center justify-center border border-dashed border-slate-800/80 rounded-xl text-gray-500 text-sm">
                  No category scores calculated yet.
                </div>
              )}
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl">
              <h2 className="text-white text-lg font-semibold mb-1">Interview Distribution</h2>
              <p className="text-gray-500 text-xs mb-5">Practiced category profiles layout volume</p>
              {allInterviews.length > 0 ? (
                <PiePerformance data={interviewDistribution} />
              ) : (
                <div className="h-64 flex items-center justify-center border border-dashed border-slate-800/80 rounded-xl text-gray-500 text-sm">
                  No tracking vectors distributed yet.
                </div>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl">
              <h2 className="text-white text-lg font-semibold mb-5">💪 Strong Topics</h2>
              <div className="space-y-4">
                {strongTopics.length > 0 ? (
                  strongTopics.map((t, idx) => (
                    <div key={idx} className="space-y-1.5 border-b border-slate-800/50 pb-2.5">
                      <div className="flex justify-between text-sm">
                        <span className="text-white font-medium">{t.topic}</span>
                        <span className="text-emerald-400 font-bold font-mono">{t.value}%</span>
                      </div>
                      <div className="w-full h-1 bg-slate-950 rounded-full overflow-hidden">
                        <div className="h-full bg-emerald-400" style={{ width: `${t.value}%` }} />
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-gray-500 text-sm">No domains scoring above 75% yet.</p>
                )}
              </div>
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl">
              <h2 className="text-white text-lg font-semibold mb-5">⚠️ Needs Improvement</h2>
              <div className="space-y-4">
                {weakTopics.length > 0 ? (
                  weakTopics.map((t, idx) => (
                    <div key={idx} className="space-y-1.5 border-b border-slate-800/50 pb-2.5">
                      <div className="flex justify-between text-sm">
                        <span className="text-white font-medium">{t.topic}</span>
                        <span className="text-yellow-400 font-bold font-mono">{t.value}%</span>
                      </div>
                      <div className="w-full h-1 bg-slate-950 rounded-full overflow-hidden">
                        <div className="h-full bg-yellow-400" style={{ width: `${t.value}%` }} />
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-gray-500 text-sm">Excellent! All tested topics score above 75%.</p>
                )}
              </div>
            </div>

            <div className="bg-slate-900 border border-cyan-500/20 rounded-2xl p-6 shadow-xl">
              <h2 className="text-cyan-300 text-lg font-semibold mb-5">🤖 AI Guidance Insights</h2>
              <div className="space-y-4 text-sm">
                <p className="text-gray-300">
                  ✔ Focus Area Core Focus Tracker: <span className="text-yellow-400 font-semibold">{metrics.weakTopic || "None"}</span>.
                </p>
                <div className="mt-4 space-y-3">
                  <p className="text-xs font-bold text-cyan-400 uppercase tracking-wider">Recommendations Roadmap</p>
                  <div className="space-y-2">
                    {recommendations.map((tip, idx) => (
                      <div key={idx} className="bg-cyan-500/5 border border-cyan-500/10 rounded-xl p-3 text-xs text-gray-300 leading-relaxed">
                        {tip}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}

export default Analytics;