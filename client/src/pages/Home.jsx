import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

import SkillProgress from "../components/SkillProgress";
import AIRecommendations from "../components/AIRecommendations";
import RecentSession from "../components/RecentSession";
import Sidebar from "../components/Sidebar";
import Topbar from "../components/Topbar";
import StatsCard from "../components/StatsCard";
import QuickAction from "../components/QuickAction";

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
      <div className="flex h-screen overflow-hidden bg-gradient-to-br from-slate-950 via-slate-900 to-black animate-pulse">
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
  const recentInterviews =
    dashboard?.recentInterviews || [];

  return (
    <div className="flex h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-black">
      <Sidebar />

      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        <Topbar />

        <main className="flex-1 overflow-y-auto px-6 pb-8 pt-5">
          <div className="mx-auto w-full max-w-[1800px]">

            {/* ================= HERO ================= */}

            <section className="mb-8 grid grid-cols-1 gap-6 xl:grid-cols-12">
              {/* Greeting Card */}

              <div className="relative min-h-[190px] overflow-hidden rounded-3xl border border-slate-800 bg-slate-900/70 p-7 xl:col-span-5">
                <div className="absolute -right-16 -top-16 h-56 w-56 rounded-full bg-cyan-500/10 blur-3xl" />

                <div className="absolute -bottom-20 left-20 h-40 w-40 rounded-full bg-blue-500/5 blur-3xl" />

                <div className="relative z-10 flex h-full flex-col justify-between">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.25em] text-slate-500">
                      {dynamicGreeting}
                    </p>

                    <h1 className="mt-3 text-3xl font-bold tracking-tight text-white lg:text-4xl">
                      {userDetails?.fullName || "Developer"} 👋
                    </h1>

                    <p className="mt-3 text-sm text-slate-400">
                      Ready to crack your next AI interview?
                    </p>
                  </div>

                  <div className="mt-7 flex flex-wrap gap-3">
                    <span className="rounded-xl border border-orange-500/20 bg-orange-500/10 px-4 py-2 text-xs font-semibold text-orange-300">
                      🔥 {metrics.currentStreak || 0} Day Streak
                    </span>

                    <span className="rounded-xl border border-emerald-500/20 bg-emerald-500/10 px-4 py-2 text-xs font-semibold text-emerald-300">
                      🎯{" "}
                      {Math.round(
                        metrics.readinessPercentage ?? 0
                      )}
                      % Interview Ready
                    </span>
                  </div>
                </div>
              </div>

              {/* Quick Actions */}

              <div className="grid min-w-0 grid-cols-1 gap-6 md:grid-cols-2 xl:col-span-7">
                <QuickAction
                  text="Start Interview"
                  className="h-full min-h-[190px]"
                />

                <QuickAction
                  text="Upload Resume"
                  className="h-full min-h-[190px]"
                />
              </div>
            </section>
                        {/* ================= STATS ================= */}

            <section className="mb-8 grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-4">
              <StatsCard
                title="Interviews Taken"
                value={metrics?.totalInterviews ?? 0}
                subtitle={
                  metrics?.interviewsThisWeek
                    ? `+${metrics.interviewsThisWeek} this week`
                    : "Steady pace"
                }
              />

              <StatsCard
                title="Average Score"
                value={`${Math.round(
                  metrics?.averageScore ?? 0
                )}/100`}
                subtitle={
                  metrics?.averageScore >= 75
                    ? "Excellent"
                    : metrics?.averageScore >= 50
                    ? "Good Progress"
                    : "Practice Recommended"
                }
              />

              <StatsCard
                title="Best Score"
                value={`${metrics?.bestScore ?? 0}/100`}
                subtitle="Personal Best"
              />

              <StatsCard
                title="Current Streak"
                value={metrics?.currentStreak ?? 0}
                subtitle="Keep Going 🔥"
              />
            </section>

            {/* ================= MAIN DASHBOARD ================= */}

            <section className="grid grid-cols-1 gap-6 lg:grid-cols-3">
              {/* ================= LEFT COLUMN ================= */}

              <div className="space-y-6 lg:col-span-2">
                {/* Recent Sessions */}

                <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-6 transition-all duration-300 hover:border-slate-700">
                  <div className="mb-6 flex items-center justify-between gap-4">
                    <div>
                      <h2 className="text-xl font-semibold tracking-tight text-white">
                        Recent Sessions
                      </h2>

                      <p className="mt-1 text-sm text-slate-500">
                        Your latest AI interview performances
                      </p>
                    </div>

                    {recentInterviews.length > 0 ? (
                      <button
                        type="button"
                        onClick={() => navigate("/history")}
                        className="shrink-0 text-sm font-medium text-cyan-400 transition hover:text-cyan-300"
                      >
                        View All ({metrics.totalInterviews}) →
                      </button>
                    ) : (
                      <span className="shrink-0 cursor-not-allowed select-none text-sm font-medium text-slate-700">
                        View All
                      </span>
                    )}
                  </div>

                  <div className="space-y-3">
                    {recentInterviews.length > 0 ? (
                      recentInterviews.map((item) => (
                        <RecentSession
                          key={item._id}
                          id={item._id}
                          company={item.company}
                          topic={item.interviewType}
                          score={item.overallScore}
                          difficulty={item.difficulty}
                          mode={item.mode}
                          time={new Date(
                            item.createdAt
                          ).toLocaleDateString("en-IN", {
                            day: "2-digit",
                            month: "short",
                          })}
                        />
                      ))
                    ) : (
                      <div className="rounded-xl border border-dashed border-slate-800 bg-slate-950/40 px-6 py-10 text-center">
                        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl border border-slate-800 bg-slate-900 text-xl">
                          🎙️
                        </div>

                        <h3 className="mt-4 text-sm font-semibold text-slate-300">
                          No interview sessions yet
                        </h3>

                        <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-slate-500">
                          Complete your first AI interview to start
                          tracking your performance and progress.
                        </p>

                        <button
                          type="button"
                          onClick={() => navigate("/ai-boot")}
                          className="mt-5 rounded-xl border border-cyan-500/20 bg-cyan-500/10 px-4 py-2 text-sm font-medium text-cyan-300 transition hover:border-cyan-500/40 hover:bg-cyan-500/15"
                        >
                          Start First Interview
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                {/* ================= TOPIC MASTERY ================= */}

                <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-6 transition-all duration-300 hover:border-slate-700">
                  <div className="mb-6">
                    <h2 className="text-xl font-semibold tracking-tight text-white">
                      Topic Mastery
                    </h2>

                    <p className="mt-1 text-sm text-slate-500">
                      Track your technical interview strengths
                    </p>
                  </div>

                  {skillMastery.length > 0 &&
                  metrics?.totalInterviews > 0 ? (
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                      {skillMastery.map((skill, index) => {
                        const colorPalette = [
                          "text-blue-400",
                          "text-yellow-400",
                          "text-emerald-400",
                          "text-purple-400",
                        ];

                        return (
                          <SkillProgress
                            key={skill.topic || index}
                            topic={skill.topic}
                            value={skill.value}
                            color={
                              colorPalette[
                                index % colorPalette.length
                              ]
                            }
                          />
                        );
                      })}
                    </div>
                  ) : (
                    <div className="rounded-xl border border-dashed border-slate-800 bg-slate-950/40 px-6 py-10 text-center">
                      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl border border-slate-800 bg-slate-900 text-xl">
                        📊
                      </div>

                      <h3 className="mt-4 text-sm font-semibold text-slate-300">
                        Topic analytics locked
                      </h3>

                      <p className="mx-auto mt-2 max-w-lg text-sm leading-relaxed text-slate-500">
                        Complete interview sessions to unlock topic
                        mastery analytics and discover your strongest
                        technical areas.
                      </p>
                    </div>
                  )}
                </div>
              </div>
                            {/* ================= RIGHT COLUMN ================= */}

              <aside className="space-y-6">
                {/* AI Recommendations */}

                <div className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/80 transition-all duration-300 hover:border-slate-700">
                  <AIRecommendations
                    insights={dashboard?.recommendations || []}
                  />
                </div>

                {/* ================= ACHIEVEMENTS ================= */}

                <div className="relative overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/80 p-6 transition-all duration-300 hover:-translate-y-1 hover:border-yellow-500/30 hover:shadow-xl hover:shadow-yellow-500/5">
                  {/* Background Glow */}

                  <div className="absolute -right-16 -top-16 h-44 w-44 rounded-full bg-yellow-500/10 blur-3xl" />

                  <div className="relative z-10">
                    {/* Header */}

                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-yellow-500/70">
                          Progress
                        </p>

                        <h2 className="mt-2 text-xl font-semibold tracking-tight text-white">
                          Achievements
                        </h2>
                      </div>

                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-yellow-500/20 bg-yellow-500/10 text-xl">
                        🏆
                      </div>
                    </div>

                    {/* Achievement Count */}

                    <div className="mt-7">
                      <div className="flex items-end gap-2">
                        <span className="text-4xl font-bold tracking-tight text-white">
                          {userDetails?.achievementsCount || 0}
                        </span>

                        <span className="pb-1 text-sm font-medium text-slate-500">
                          unlocked
                        </span>
                      </div>

                      <p className="mt-3 text-sm leading-relaxed text-slate-400">
                        Complete interviews, improve your scores, and
                        maintain streaks to unlock new milestones.
                      </p>
                    </div>

                    {/* Progress Divider */}

                    <div className="my-6 h-px bg-gradient-to-r from-transparent via-slate-700 to-transparent" />

                    {/* Achievement Hints */}

                    <div className="space-y-3">
                      <div className="flex items-center gap-3 rounded-xl border border-slate-800 bg-slate-950/40 px-4 py-3">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-orange-500/10 text-sm">
                          🔥
                        </div>

                        <div className="min-w-0">
                          <p className="text-sm font-medium text-slate-300">
                            Build your streak
                          </p>

                          <p className="mt-0.5 text-xs text-slate-600">
                            Practice interviews consistently
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-3 rounded-xl border border-slate-800 bg-slate-950/40 px-4 py-3">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-emerald-500/10 text-sm">
                          🎯
                        </div>

                        <div className="min-w-0">
                          <p className="text-sm font-medium text-slate-300">
                            Improve your score
                          </p>

                          <p className="mt-0.5 text-xs text-slate-600">
                            Master your weakest interview topics
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* View Button */}

                    <button
                      type="button"
                      onClick={() => navigate("/achievements")}
                      className="mt-6 w-full rounded-xl border border-slate-700 bg-slate-800 py-3 text-sm font-semibold text-white transition-all duration-300 hover:border-yellow-500/30 hover:bg-slate-700"
                    >
                      View Achievements
                    </button>
                  </div>
                </div>
              </aside>
            </section>
                      </div>
        </main>
      </div>
    </div>
  );
}

export default Home;