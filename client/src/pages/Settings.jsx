import { useEffect, useState } from "react";
import Sidebar from "../components/Sidebar";
import Topbar from "../components/Topbar";
import toast, { Toaster } from "react-hot-toast";

import {
  FaCog,
  FaMicrophone,
  FaBell,
  FaGlobe,
  FaShieldAlt,
  FaInfoCircle,
  FaSave,
  FaUndo,
} from "react-icons/fa";

function Settings() {
  const defaultSettings = {
    voice: "Female",
    speed: "Normal",
    volume: 80,
    autoRead: true,
    interviewNotifications: true,
    achievementNotifications: true,
    resumeNotifications: true,
    language: "English",
  };

  const [settings, setSettings] = useState(defaultSettings);

  useEffect(() => {
    const saved = localStorage.getItem("settings");
    if (saved) {
      try {
        setSettings(JSON.parse(saved));
      } catch (err) {
        console.error("Failed to parse local browser configurations:", err);
      }
    }
  }, []);

  const saveSettings = () => {
    localStorage.setItem("settings", JSON.stringify(settings));
    toast.success("Settings saved successfully! 🎉");
  };

  const resetSettings = () => {
    if (!window.confirm("Reset all customizations back to platform defaults?")) return;
    setSettings(defaultSettings);
    localStorage.removeItem("settings");
    toast.success("Settings reset to platform defaults.");
  };

  const updateSetting = (key, value) => {
    setSettings((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  return (
    <div className="flex h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-black">
      <Toaster position="top-right" reverseOrder={false} />
      <Sidebar />

      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        <Topbar />

        <main className="flex-1 overflow-y-auto">
          <div className="mx-auto w-full max-w-5xl space-y-8 p-8">
          
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div className="flex gap-3 w-full sm:w-auto ml-auto">
              <button
                onClick={resetSettings}
                className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-slate-800 bg-slate-900/60 text-sm font-semibold text-gray-400 hover:text-white hover:bg-slate-800 transition"
              >
                <FaUndo className="text-xs" />
                <span>Reset Defaults</span>
              </button>
              <button
                onClick={saveSettings}
                className="flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-cyan-600 text-sm font-semibold text-white hover:bg-cyan-500 shadow-lg shadow-cyan-600/20 transition"
              >
                <FaSave className="text-xs" />
                <span>Save Changes</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="md:col-span-2 space-y-6">
              
              <div className="bg-slate-900 border border-slate-800/80 rounded-2xl p-6 shadow-xl space-y-6">
                <div className="flex items-center gap-3 border-b border-slate-800/60 pb-4">
                  <FaMicrophone className="text-cyan-400 text-lg" />
                  <h2 className="text-xl font-bold text-white">AI Voice Engine</h2>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div className="flex flex-col gap-2">
                    <label className="text-gray-400 text-xs font-semibold uppercase tracking-wider">Voice Profile</label>
                    <select
                      value={settings.voice}
                      onChange={(e) => updateSetting("voice", e.target.value)}
                      className="bg-slate-950 border border-slate-800 rounded-xl p-3 text-sm text-gray-300 outline-none hover:border-slate-700 transition cursor-pointer"
                    >
                      <option value="Female">Female (Amelia)</option>
                      <option value="Male">Male (Ethan)</option>
                      <option value="Neural_Mono">Neural Robot (Monospace)</option>
                    </select>
                  </div>

                  <div className="flex flex-col gap-2">
                    <label className="text-gray-400 text-xs font-semibold uppercase tracking-wider">Pacing Speed</label>
                    <select
                      value={settings.speed}
                      onChange={(e) => updateSetting("speed", e.target.value)}
                      className="bg-slate-950 border border-slate-800 rounded-xl p-3 text-sm text-gray-300 outline-none hover:border-slate-700 transition cursor-pointer"
                    >
                      <option value="Slow">Relaxed (0.8x)</option>
                      <option value="Normal">Normal (1.0x)</option>
                      <option value="Fast">Express (1.25x)</option>
                    </select>
                  </div>
                </div>

                <div className="flex flex-col gap-3 pt-2">
                  <div className="flex justify-between items-center text-xs font-semibold uppercase tracking-wider text-gray-400">
                    <span>Output Volume</span>
                    <span className="font-mono text-cyan-400 text-sm font-bold">{settings.volume}%</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={settings.volume}
                    onChange={(e) => updateSetting("volume", parseInt(e.target.value))}
                    className="w-full h-2 rounded-lg bg-slate-950 border border-slate-800 appearance-none cursor-pointer accent-cyan-500"
                  />
                </div>

                <div className="flex justify-between items-center bg-slate-950/40 border border-slate-800/50 p-4 rounded-xl">
                  <div>
                    <h3 className="text-white text-sm font-semibold">Auto-Read Out Loud</h3>
                    <p className="text-gray-500 text-xs mt-1">Automatically read interview questions upon presentation.</p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={settings.autoRead}
                      onChange={(e) => updateSetting("autoRead", e.target.checked)}
                      className="sr-only peer"
                    />
                    <div className="w-11 h-6 bg-slate-800 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:left-[2px] after:bg-gray-400 after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-cyan-600 peer-checked:after:bg-white" />
                  </label>
                </div>
              </div>

              <div className="bg-slate-900 border border-slate-800/80 rounded-2xl p-6 shadow-xl space-y-5">
                <div className="flex items-center gap-3 border-b border-slate-800/60 pb-4">
                  <FaBell className="text-purple-400 text-lg" />
                  <h2 className="text-xl font-bold text-white">Alert Signals & Notifications</h2>
                </div>

                <div className="divide-y divide-slate-800/50 space-y-4">
                  <div className="flex justify-between items-center pt-2">
                    <div>
                      <h3 className="text-white text-sm font-semibold">Session Loop Notifications</h3>
                      <p className="text-gray-500 text-xs mt-1">Receive scoring processing completion alert banners.</p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={settings.interviewNotifications}
                        onChange={(e) => updateSetting("interviewNotifications", e.target.checked)}
                        className="sr-only peer"
                      />
                      <div className="w-11 h-6 bg-slate-800 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:left-[2px] after:bg-gray-400 after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-purple-600 peer-checked:after:bg-white" />
                    </label>
                  </div>

                  <div className="flex justify-between items-center pt-4">
                    <div>
                      <h3 className="text-white text-sm font-semibold">Trophy Achievement Milestones</h3>
                      <p className="text-gray-500 text-xs mt-1">Notify on reward unlock events instantly.</p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={settings.achievementNotifications}
                        onChange={(e) => updateSetting("achievementNotifications", e.target.checked)}
                        className="sr-only peer"
                      />
                      <div className="w-11 h-6 bg-slate-800 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:left-[2px] after:bg-gray-400 after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-purple-600 peer-checked:after:bg-white" />
                    </label>
                  </div>

                  <div className="flex justify-between items-center pt-4">
                    <div>
                      <h3 className="text-white text-sm font-semibold">Resume Tracking Document Logs</h3>
                      <p className="text-gray-500 text-xs mt-1">Receive warning notifications for stale profile contexts.</p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={settings.resumeNotifications}
                        onChange={(e) => updateSetting("resumeNotifications", e.target.checked)}
                        className="sr-only peer"
                      />
                      <div className="w-11 h-6 bg-slate-800 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:left-[2px] after:bg-gray-400 after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-purple-600 peer-checked:after:bg-white" />
                    </label>
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-6">
              <div className="bg-slate-900 border border-slate-800/80 rounded-2xl p-6 shadow-xl space-y-4">
                <div className="flex items-center gap-3 border-b border-slate-800/60 pb-3">
                  <FaGlobe className="text-emerald-400 text-base" />
                  <h2 className="text-lg font-bold text-white">Localization</h2>
                </div>
                <div className="flex flex-col gap-2">
                  <label className="text-gray-400 text-xs font-semibold uppercase tracking-wider">Evaluation Language</label>
                  <select
                    value={settings.language}
                    onChange={(e) => updateSetting("language", e.target.value)}
                    className="bg-slate-950 border border-slate-800 rounded-xl p-3 text-sm text-gray-300 outline-none hover:border-slate-700 transition cursor-pointer w-full"
                  >
                    <option value="English">English (Global)</option>
                    <option value="Hindi">Hindi (In-dev)</option>
                    <option value="Spanish">Spanish</option>
                  </select>
                </div>
              </div>

              <div className="bg-slate-900 border border-slate-800/80 rounded-2xl p-6 shadow-xl space-y-3 select-none">
                <div className="flex items-center gap-3 border-b border-slate-800/60 pb-3">
                  <FaShieldAlt className="text-yellow-500 text-base" />
                  <h2 className="text-lg font-bold text-white">Privacy Engine</h2>
                </div>
                <div className="flex gap-3 text-xs text-gray-400 leading-relaxed font-medium">
                  <FaInfoCircle className="text-slate-500 mt-0.5 text-base flex-shrink-0" />
                  <p>
                    Audio streams, textual scripts, and extracted PDF contextual data logs parsed under this sandbox profile map exclusively to secured local environment configurations.
                  </p>
                </div>
              </div>
            </div>
          </div>
          </div>
        </main>
      </div>
    </div>
  );
}

export default Settings;