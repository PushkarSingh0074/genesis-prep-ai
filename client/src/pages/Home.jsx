import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

import SkillProgress from "../components/SkillProgress";
import AIRecommendations from "../components/AIRecommendations";
import RecentSession from "../components/RecentSession";
import Sidebar from "../components/Sidebar";
import Topbar from "../components/Topbar";
import { motion } from "framer-motion";
import { FaClipboardCheck, FaChartLine, FaTrophy, FaMicrophone, FaKeyboard, FaFileUpload } from "react-icons/fa";
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";
import { Planet } from "../components/Logo";

import PageLoader from "../components/PageLoader";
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

  if (loading) return <PageLoader />;

  const metrics = dashboard?.metrics || {};
  const userDetails = dashboard?.user || {};
  const skillMastery = dashboard?.skillMastery || [];
  const recentInterviews = dashboard?.recentInterviews || [];
  const trend = [...recentInterviews].reverse().map((i) => ({
    label: new Date(i.createdAt).toLocaleDateString("en-IN", { day: "2-digit", month: "short" }),
    score: i.overallScore,
  }));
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
            {/* Hero */}
            <section className="glass relative overflow-hidden rounded-3xl p-6 sm:p-9">
              <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-cyan-400/15 blur-[90px]" />
              <div className="pointer-events-none absolute -bottom-24 left-1/3 h-56 w-56 rounded-full bg-violet-500/15 blur-[90px]" />
              <div className="relative flex items-center justify-between gap-6">
                <div className="min-w-0">
                  <p className="text-sm font-medium text-cyan-300">{dynamicGreeting}</p>
                  <h1 className="mt-1 text-3xl font-bold tracking-tight text-white sm:text-5xl">
                    Welcome back, <span className="text-shimmer">{firstName}</span>
                  </h1>
                  <p className="mt-3 max-w-md text-slate-400">
                    {metrics?.totalInterviews > 0
                      ? "Pick up where you left off and keep improving."
                      : "Take your first mock interview and get instant feedback."}
                  </p>
                  <div className="mt-6 flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={() => navigate("/interview-mode")}
                      className="rounded-xl bg-gradient-to-r from-cyan-400 to-sky-400 px-7 py-3 text-sm font-semibold text-white shadow-[0_0_30px_rgba(34,211,238,0.3)] transition hover:scale-[1.03] hover:brightness-110 active:scale-[0.98]"
                    >
                      Start interview
                    </button>
                    <button
                      type="button"
                      onClick={() => navigate("/profile")}
                      className="rounded-xl border border-slate-700 bg-slate-900/50 px-5 py-3 text-sm font-medium text-slate-200 transition hover:border-cyan-400"
                    >
                      Upload resume
                    </button>
                  </div>
                </div>
                <div className="hidden shrink-0 md:block" style={{ animation: "floaty 7s ease-in-out infinite" }}>
                  <Planet size={300} />
                </div>
              </div>
            </section>

            {/* Quick start */}
            <section>
              <h2 className="mb-4 text-lg font-semibold text-white">Start practicing</h2>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                {[
                  { icon: <FaMicrophone />, title: "Voice interview", text: "Hear the question, answer out loud.", to: "/interview-options", state: { mode: "voice" }, tone: "from-cyan-400 to-sky-500" },
                  { icon: <FaKeyboard />, title: "Text interview", text: "Read the question, type your answer.", to: "/interview-options", state: { mode: "text" }, tone: "from-fuchsia-400 to-violet-500" },
                  { icon: <FaFileUpload />, title: "Resume round", text: "Questions built from your own resume.", to: "/profile", tone: "from-amber-300 to-orange-500" },
                ].map((a) => (
                  <button
                    key={a.title}
                    type="button"
                    onClick={() => navigate(a.to, a.state ? { state: a.state } : undefined)}
                    className="glass group rounded-2xl p-5 text-left transition hover:-translate-y-1"
                  >
                    <span className={`flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br ${a.tone} text-lg text-white shadow-lg`}>{a.icon}</span>
                    <p className="mt-4 font-semibold text-white">{a.title}</p>
                    <p className="mt-1 text-sm text-slate-400">{a.text}</p>
                  </button>
                ))}
              </div>
            </section>

            {/* Stats */}
            <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              {stats.map((st, i) => (
                <motion.div
                  key={st.label}
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 + i * 0.08 }}
                  className="glass flex items-center gap-4 rounded-2xl p-5"
                >
                  <span className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl text-xl ${["bg-cyan-400/10 text-cyan-300", "bg-violet-400/10 text-violet-300", "bg-amber-400/10 text-amber-300"][i]}`}>
                    {[<FaClipboardCheck key="a" />, <FaChartLine key="b" />, <FaTrophy key="c" />][i]}
                  </span>
                  <div>
                    <p className="text-sm text-slate-400">{st.label}</p>
                    <p className="text-3xl font-bold tracking-tight text-white">{st.value}</p>
                  </div>
                </motion.div>
              ))}
            </section>

            {/* Score trend */}
            {trend.length > 1 && (
              <section className="glass rounded-2xl p-5">
                <h2 className="mb-3 text-lg font-semibold text-white">Score trend</h2>
                <div className="h-44">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={trend} margin={{ left: -20, right: 8, top: 8 }}>
                      <defs>
                        <linearGradient id="trendFill" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#38d9f3" stopOpacity={0.45} />
                          <stop offset="100%" stopColor="#38d9f3" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <XAxis dataKey="label" tick={{ fill: "#8892a6", fontSize: 11 }} axisLine={false} tickLine={false} />
                      <YAxis domain={[0, 100]} tick={{ fill: "#8892a6", fontSize: 11 }} axisLine={false} tickLine={false} />
                      <Tooltip contentStyle={{ background: "#0b0d12", border: "1px solid #252a35", borderRadius: 10, color: "#fff" }} />
                      <Area type="monotone" dataKey="score" stroke="#38d9f3" strokeWidth={2.5} fill="url(#trendFill)" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </section>
            )}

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
