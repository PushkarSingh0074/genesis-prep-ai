import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

import SkillProgress from "../components/SkillProgress";
import AIRecommendations from "../components/AIRecommendations";
import RecentSession from "../components/RecentSession";
import Sidebar from "../components/Sidebar";
import Topbar from "../components/Topbar";
import { motion } from "framer-motion";

function Home() {
  const navigate = useNavigate();

  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);

  const currentHour = new Date().getHours();

  const dynamicGreeting =
    currentHour < 12
      ? "Good Morning"
      : currentHour < 17
      ? "Good Afternoon"
      : "Good Evening";

  const fetchDashboard = useCallback(async () => {
    try {
      const token = localStorage.getItem("token");

      if (!token) {
        navigate("/login");
        return;
      }

      const API =
        import.meta.env.VITE_API_URL || "http://localhost:5000";

      const res = await axios.get(`${API}/api/dashboard`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setDashboard(res.data);
    } catch (err) {
      console.error(
        "Dashboard metric resolution exception:",
        err.message
      );

      if (err.response?.status === 401) {
        localStorage.removeItem("token");
        navigate("/login");
      }
    } finally {
      setLoading(false);
    }
  }, [navigate]);

  useEffect(() => {
    fetchDashboard();
  }, [fetchDashboard]);

  useEffect(() => {
    window.addEventListener("profileUpdated", fetchDashboard);

    return () => {
      window.removeEventListener(
        "profileUpdated",
        fetchDashboard
      );
    };
  }, [fetchDashboard]);

  if (loading) {
    return (
      <div className="flex h-screen overflow-hidden bg-slate-950 animate-pulse">
        <div className="hidden h-full w-64 border-r border-slate-900 bg-slate-950/40 md:block" />

        <div className="flex flex-1 flex-col overflow-y-auto p-6">
          <div className="space-y-6">
            <div className="h-16 rounded-2xl border border-slate-800 bg-slate-900" />

            <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
              <div className="h-52 rounded-3xl border border-slate-800 bg-slate-900 xl:col-span-5" />

              <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:col-span-7">
                <div className="h-52 rounded-3xl border border-slate-800 bg-slate-900" />

                <div className="h-52 rounded-3xl border border-slate-800 bg-slate-900" />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-4">
              {[...Array(4)].map((_, index) => (
                <div
                  key={index}
                  className="h-40 rounded-2xl border border-slate-800 bg-slate-900"
                />
              ))}
            </div>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
              <div className="space-y-6 lg:col-span-2">
                <div className="h-72 rounded-2xl border border-slate-800 bg-slate-900" />

                <div className="h-56 rounded-2xl border border-slate-800 bg-slate-900" />
              </div>

              <div className="space-y-6">
                <div className="h-64 rounded-2xl border border-slate-800 bg-slate-900" />

                <div className="h-48 rounded-2xl border border-slate-800 bg-slate-900" />
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const metrics = dashboard?.metrics || {};
  const userDetails = dashboard?.user || {};
  const skillMastery = dashboard?.skillMastery || [];
  const recentInterviews = dashboard?.recentInterviews || [];
  const firstName = (userDetails?.fullName || "there").split(" ")[0];

  const stats = [
    { label: "Interviews", value: metrics?.totalInterviews ?? 0 },
    { label: "Average score", value: `${Math.round(metrics?.averageScore ?? 0)}` },
    { label: "Best score", value: `${metrics?.bestScore ?? 0}` },
  ];

  return (
    <div className="flex h-screen bg-slate-950">
      <Sidebar />

      <div className="flex min-w-0 flex-1 flex-col overflow-hidden max-md:pb-16">
        <Topbar />

        <main className="flex-1 overflow-y-auto px-6 pb-12 pt-8 lg:px-10">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: "easeOut" }}
            className="mx-auto w-full max-w-5xl space-y-10"
          >
            {/* Hero: one message, one main action */}
            <section className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-sm text-slate-500">{dynamicGreeting}</p>
                <h1 className="mt-1 text-3xl font-semibold tracking-tight text-white sm:text-4xl">
                  Welcome back, {firstName}
                </h1>
                <p className="mt-2 max-w-md text-slate-400">
                  {metrics?.totalInterviews > 0
                    ? "Pick up where you left off and keep improving."
                    : "Take your first mock interview and get instant feedback."}
                </p>
              </div>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => navigate("/profile")}
                  className="rounded-xl px-4 py-3 text-sm font-medium text-slate-300 transition hover:bg-slate-900 hover:text-white"
                >
                  Upload resume
                </button>
                <button
                  type="button"
                  onClick={() => navigate("/interview-mode")}
                  className="rounded-xl bg-cyan-500 px-6 py-3 text-sm font-semibold text-slate-950 shadow-lg shadow-cyan-500/20 transition hover:bg-cyan-400 active:scale-[0.98]"
                >
                  Start interview
                </button>
              </div>
            </section>

            {/* Stats: one quiet strip instead of four cards */}
            <section className="grid grid-cols-3 divide-x divide-slate-800 rounded-2xl border border-slate-800 bg-slate-900/40">
              {stats.map((st) => (
                <div key={st.label} className="px-6 py-5">
                  <p className="text-sm text-slate-500">{st.label}</p>
                  <p className="mt-1 text-3xl font-semibold tracking-tight text-white">{st.value}</p>
                </div>
              ))}
            </section>

            {/* Recent sessions */}
            <section>
              <div className="mb-4 flex items-center justify-between">
                <h2 className="text-lg font-semibold text-white">Recent sessions</h2>
                {recentInterviews.length > 0 && (
                  <button
                    type="button"
                    onClick={() => navigate("/history")}
                    className="text-sm text-cyan-400 transition hover:text-cyan-300"
                  >
                    View all
                  </button>
                )}
              </div>

              {recentInterviews.length > 0 ? (
                <div className="space-y-3">
                  {recentInterviews.map((item) => (
                    <RecentSession
                      key={item._id}
                      id={item._id}
                      company={item.company}
                      topic={item.interviewType}
                      score={item.overallScore}
                      difficulty={item.difficulty}
                      mode={item.mode}
                      time={new Date(item.createdAt).toLocaleDateString("en-IN", {
                        day: "2-digit",
                        month: "short",
                      })}
                    />
                  ))}
                </div>
              ) : (
                <div className="rounded-2xl border border-dashed border-slate-800 px-6 py-12 text-center">
                  <p className="text-slate-300">No interviews yet</p>
                  <p className="mt-1 text-sm text-slate-500">Your sessions and scores will show up here.</p>
                </div>
              )}
            </section>

            {/* Topics and tips only once there is data */}
            {skillMastery.length > 0 && metrics?.totalInterviews > 0 && (
              <section>
                <h2 className="mb-4 text-lg font-semibold text-white">Topic mastery</h2>
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  {skillMastery.map((skill, index) => (
                    <SkillProgress
                      key={skill.topic || index}
                      topic={skill.topic}
                      value={skill.value}
                      color={["text-blue-400", "text-yellow-400", "text-emerald-400", "text-purple-400"][index % 4]}
                    />
                  ))}
                </div>
              </section>
            )}

            {(dashboard?.recommendations || []).length > 0 && (
              <section className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/40">
                <AIRecommendations insights={dashboard.recommendations} />
              </section>
            )}
          </motion.div>
        </main>
      </div>
    </div>
  );
}

export default Home;
