import { useEffect, useMemo, useState } from "react";
import axios from "axios";
import toast from "react-hot-toast";
import { FaTrophy, FaFire, FaStar, FaLock, FaCheckCircle } from "react-icons/fa";

import Sidebar from "../components/Sidebar";
import Topbar from "../components/Topbar";

function Achievements() {
  const [achievements, setAchievements] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAchievements = async () => {
      try {
        const token = localStorage.getItem("token");
        const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

        const { data } = await axios.get(`${API_URL}/api/dashboard`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        const iconMap = {
          Interview: <FaStar />,
          Performance: <FaTrophy />,
          Consistency: <FaFire />,
          Resume: <FaStar />,
        };
        const colorMap = {
          Interview: "text-cyan-400",
          Performance: "text-yellow-400",
          Consistency: "text-orange-400",
          Resume: "text-green-400",
        };
        const bgMap = {
          Interview: "bg-cyan-500/10",
          Performance: "bg-yellow-500/10",
          Consistency: "bg-orange-500/10",
          Resume: "bg-green-500/10",
        };

        setAchievements(
          (data.achievements || []).map((achievement) => ({
            ...achievement,
            icon: iconMap[achievement.category] || <FaStar />,
            color: colorMap[achievement.category] || "text-cyan-400",
            bg: bgMap[achievement.category] || "bg-cyan-500/10",
          }))
        );
      } catch (error) {
        console.error(error);
        toast.error("Failed to load achievements.");
      } finally {
        setLoading(false);
      }
    };

    fetchAchievements();
  }, []);

  const unlockedCount = useMemo(
    () => achievements.filter((a) => a.unlocked).length,
    [achievements]
  );

  const completionPercentage = useMemo(
    () =>
      achievements.length > 0
        ? Math.round((unlockedCount / achievements.length) * 100)
        : 0,
    [unlockedCount, achievements]
  );

  const totalXP = useMemo(
    () =>
      achievements.reduce(
        (xp, item) => (item.unlocked ? xp + (item.xp || 0) : xp),
        0
      ),
    [achievements]
  );

  const level = useMemo(() => Math.floor(totalXP / 200) + 1, [totalXP]);
  const nextLevelXP = useMemo(() => level * 200, [level]);

  if (loading) {
    return (
      <div className="flex h-screen overflow-hidden bg-gradient-to-br from-slate-950 via-slate-900 to-black animate-pulse">
        <div className="hidden h-full w-64 border-r border-slate-900 bg-slate-950/40 md:block" />
        <div className="flex flex-1 items-center justify-center font-semibold text-white">
          Loading achievements dashboard...
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-black">
      <Sidebar />

      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        <Topbar />

        <main className="flex-1 overflow-y-auto">
          <div className="mx-auto w-full max-w-6xl space-y-8 p-8">
            <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-2xl">
              <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
                <div>
                  <h2 className="text-xl font-bold text-white">Dashboard Overview</h2>
                  <p className="mt-1 text-xs text-gray-400">
                    Review your total aggregate milestone telemetry fields.
                  </p>
                </div>

                <div className="text-left md:text-right">
                  <p className="text-lg font-semibold text-cyan-400">Level {level}</p>
                  <p className="mt-1 font-mono text-sm text-gray-400">
                    {totalXP} / {nextLevelXP} XP
                  </p>
                </div>
              </div>

              <div className="mt-6 h-3 w-full overflow-hidden rounded-full bg-slate-800">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-cyan-400 to-blue-500 transition-all duration-700"
                  style={{
                    width: `${Math.min((totalXP / nextLevelXP) * 100, 100)}%`,
                  }}
                />
              </div>

              <div className="mt-8 grid grid-cols-2 gap-5 md:grid-cols-4">
                {[
                  ["Total Achievements", achievements.length, "text-white"],
                  ["Unlocked", unlockedCount, "text-green-400"],
                  ["Completion", `${completionPercentage}%`, "text-yellow-400"],
                  ["XP Earned", totalXP, "text-cyan-400"],
                ].map(([label, value, color]) => (
                  <div
                    key={label}
                    className="rounded-xl border border-slate-800/40 bg-slate-800/60 p-4"
                  >
                    <p className="text-sm font-medium text-gray-400">{label}</p>
                    <p className={`mt-1 font-mono text-2xl font-bold ${color}`}>
                      {value}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-4">
              <h2 className="text-xl font-bold tracking-wide text-white">
                Unlocked & Pending Milestones
              </h2>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {achievements.map((item) => {
                  const isItemUnlocked = item.unlocked;
                  const cardProgressRatio = Math.min(
                    (item.progress / item.target) * 100,
                    100
                  );

                  return (
                    <div
                      key={item.id || item.title}
                      className={`relative flex flex-col justify-between rounded-2xl border bg-slate-900 p-5 shadow-xl transition-all duration-300 ${
                        isItemUnlocked
                          ? "border-slate-800 hover:-translate-y-1 hover:border-cyan-500/30 hover:bg-slate-800/70"
                          : "select-none border-slate-900 opacity-60 grayscale"
                      }`}
                    >
                      {isItemUnlocked && (
                        <FaCheckCircle className="absolute right-4 top-4 text-sm text-emerald-500" />
                      )}

                      <div>
                        <div
                          className={`flex h-12 w-12 items-center justify-center rounded-xl ${
                            isItemUnlocked
                              ? item.bg
                              : "border border-slate-900 bg-slate-950 text-slate-700"
                          }`}
                        >
                          <span
                            className={`${
                              isItemUnlocked ? item.color : "text-slate-600"
                            } text-2xl`}
                          >
                            {isItemUnlocked ? item.icon : <FaLock className="text-lg" />}
                          </span>
                        </div>

                        <div className="mt-4">
                          <span className="w-fit rounded-md border border-slate-800/60 bg-slate-950 px-2 py-0.5 text-[10px] font-bold uppercase tracking-widest text-slate-500">
                            {item.category}
                          </span>
                          <h3 className="mt-2 text-base font-bold tracking-wide text-white">
                            {item.title}
                          </h3>
                          <p className="mt-1 text-xs font-medium leading-relaxed text-gray-400">
                            {item.description}
                          </p>
                        </div>
                      </div>

                      <div className="mt-6 space-y-2">
                        <div className="flex items-center justify-between text-[11px] font-semibold text-gray-500">
                          <span>Progress</span>
                          <span className="font-mono text-gray-400">
                            {item.progress}/{item.target}
                          </span>
                        </div>

                        <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-950">
                          <div
                            className={`h-full rounded-full transition-all duration-500 ${
                              isItemUnlocked
                                ? "bg-gradient-to-r from-cyan-500 to-blue-500"
                                : "bg-slate-800"
                            }`}
                            style={{ width: `${cardProgressRatio}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}

export default Achievements;
