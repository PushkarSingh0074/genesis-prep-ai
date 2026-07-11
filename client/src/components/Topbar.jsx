import { useState, useRef, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import axios from "axios";
import {
  FaBell,
  FaFire,
  FaTrophy,
  FaHome,
  FaChartLine,
  FaHistory,
  FaUser,
  FaCog,
} from "react-icons/fa";
import { motion, AnimatePresence } from "framer-motion";
import NotificationDropdown from "./NotificationDropdown";

function Topbar() {
  const navigate = useNavigate();
  const location = useLocation();

  const pages = {
    "/dashboard": {
      title: "Dashboard",
      color: "text-white",
      line: "from-cyan-400 to-cyan-600",
      orb: "bg-cyan-400",
      icon: <FaHome />,
      label: "OVERVIEW",
    },
    "/analytics": {
      title: "Analytics",
      color: "text-white",
      line: "from-blue-400 to-indigo-500",
      orb: "bg-blue-400",
      icon: <FaChartLine />,
      label: "PERFORMANCE INTELLIGENCE",
    },
    "/history": {
      title: "History",
      color: "text-white",
      line: "from-slate-300 to-slate-500",
      orb: "bg-slate-300",
      icon: <FaHistory />,
      label: "INTERVIEW ARCHIVE",
    },
    "/achievements": {
      title: "Achievements",
      color: "text-white",
      line: "from-yellow-400 to-orange-500",
      orb: "bg-yellow-400",
      icon: <FaTrophy />,
      label: "MILESTONE CENTER",
    },
    "/profile": {
      title: "Profile",
      color: "text-white",
      line: "from-purple-400 to-pink-500",
      orb: "bg-purple-400",
      icon: <FaUser />,
      label: "CANDIDATE IDENTITY",
    },
    "/settings": {
      title: "Settings",
      color: "text-white",
      line: "from-emerald-400 to-green-500",
      orb: "bg-emerald-400",
      icon: <FaCog />,
      label: "PLATFORM CONTROL",
    },
  };

  const currentPage = pages[location.pathname] || pages["/dashboard"];
  
  // Updated default identity maps here
  const [userData, setUserData] = useState({ name: "User", currentStreak: 0 });
  const [showNotifications, setShowNotifications] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const notificationRef = useRef(null);

  const fetchLiveProfile = async () => {
    try {
      const token = localStorage.getItem("token");
      const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

      if (!token) return;

      let dbUser = {};
      let metrics = { currentStreak: 0 };

      try {
        const profileRes = await axios.get(`${API_URL}/api/profile`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        dbUser = profileRes.data.user || {};
      } catch (err) {
        console.error("Profile endpoint error:", err);
      }

      try {
        const dashboardRes = await axios.get(`${API_URL}/api/dashboard`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        metrics = dashboardRes.data.metrics || metrics;
      } catch (err) {
        console.warn("Dashboard metrics unavailable.", err);
      }
      
      const verifiedStreak = metrics.currentStreak || 0;

      if (dbUser.name) {
        setUserData({ 
          name: dbUser.name, 
          currentStreak: verifiedStreak
        });
      } else {
        const cached = JSON.parse(localStorage.getItem("user") || "{}");
        setUserData({ 
          // Updated fallback logic hook
          name: cached.name || cached.fullName || "User",
          currentStreak: verifiedStreak
        });
      }
    } catch (e) {
      console.error("Topbar live profile synchronization breakdown:", e);
    }
  };

  useEffect(() => {
    fetchLiveProfile();
    window.addEventListener("profileUpdated", fetchLiveProfile);
    return () => window.removeEventListener("profileUpdated", fetchLiveProfile);
  }, []);

  useEffect(() => {
    const fetchNotifications = async () => {
      try {
        const token = localStorage.getItem("token");
        const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

        if (!token) return;

        const { data } = await axios.get(`${API_URL}/api/notifications`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        setNotifications(data.notifications || []);
      } catch (error) {
        console.error("Failed to load notifications", error);
      }
    };

    fetchNotifications();
  }, []);

  useEffect(() => {
    const handler = (event) => {
      if (notificationRef.current && !notificationRef.current.contains(event.target)) {
        setShowNotifications(false);
      }
    };

    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const handleNotificationClick = async (notification) => {
    try {
      const token = localStorage.getItem("token");
      const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

      await axios.patch(
        `${API_URL}/api/notifications/${notification._id}`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setNotifications((prev) =>
        prev.map((n) => n._id === notification._id ? { ...n, read: true } : n)
      );

      setShowNotifications(false);

      switch (notification.type) {
        case "achievement": navigate("/achievements"); break;
        case "resume": navigate("/profile"); break;
        case "interview":
        case "score": navigate("/history"); break;
        default: break;
      }
    } catch (err) {
      console.error("Error executing notification click routine update:", err);
    }
  };

  const handleMarkAllRead = async () => {
    try {
      const token = localStorage.getItem("token");
      const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

      await axios.patch(
        `${API_URL}/api/notifications/read-all`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    } catch (error) {
      console.error("Critical error firing batch read operations updates:", error);
    }
  };

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <div className="relative z-[100] flex w-full items-center justify-between gap-6 border-b border-slate-800 bg-slate-950/55 px-6 py-3 backdrop-blur-xl lg:px-10">
      
      {/* Dynamic Page Identity */}
      <div className="min-w-0">
        <AnimatePresence mode="wait">
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, x: -16 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 16 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
            className="flex items-center gap-4"
          >
            <motion.div
              initial={{ scale: 0.85, rotate: -8 }}
              animate={{ scale: 1, rotate: 0 }}
              className={`hidden h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br ${currentPage.line} text-lg text-slate-950 shadow-lg sm:flex`}
            >
              {currentPage.icon}
            </motion.div>

            <div className="min-w-0">
              <p className="mb-1 text-[10px] font-bold tracking-[0.24em] text-slate-500">
                {currentPage.label}
              </p>

              <div className="relative inline-block pb-3">
                <div className="flex items-center gap-3">
                  <motion.span
                    animate={{ scale: [1, 1.2, 1], opacity: [0.65, 1, 0.65] }}
                    transition={{ duration: 2, repeat: Infinity }}
                    className={`h-2.5 w-2.5 shrink-0 rounded-full ${currentPage.orb}`}
                  />
                  <h1 className={`whitespace-nowrap text-3xl font-black tracking-[-0.04em] lg:text-4xl ${currentPage.color}`}>
                    {currentPage.title}
                  </h1>
                </div>

                <motion.div
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: 1 }}
                  transition={{ duration: 0.35, ease: "easeOut" }}
                  style={{ transformOrigin: "left" }}
                  className={`absolute bottom-0 left-0 h-1 w-full rounded-full bg-gradient-to-r ${currentPage.line}`}
                />
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Right Controls */}
      <div className="flex items-center gap-4">
        {/* Live Streak Tracker */}
        <div className="flex items-center gap-2 bg-orange-500/10 border border-orange-500/20 rounded-xl px-4 py-2">
          <FaFire className="text-orange-400" />
          <div>
            <p className="text-orange-300 text-sm font-semibold">
              {userData.currentStreak || 0} Day Streak
            </p>
            <p className="text-gray-500 text-xs">
              {(userData.currentStreak || 0) === 0 ? "Start your first interview" : "Keep the streak alive"}
            </p>
          </div>
        </div>

        {/* Achievement Link */}
        <button
          onClick={() => navigate("/achievements")}
          className="bg-slate-900 border border-slate-700 p-3 rounded-xl hover:bg-slate-800 transition"
        >
          <FaTrophy className="text-yellow-400 text-lg" />
        </button>

        {/* Notifications Control Section */}
        <div ref={notificationRef} className="relative z-[200]">
          <button
            onClick={() => setShowNotifications(!showNotifications)}
            className="relative bg-slate-900 border border-slate-700 p-3 rounded-xl hover:bg-slate-800 transition"
          >
            <FaBell className="text-gray-300" />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[10px] w-5 h-5 rounded-full flex items-center justify-center">
                {unreadCount}
              </span>
            )}
          </button>

          {showNotifications && (
            <NotificationDropdown
              notifications={notifications}
              onClose={() => setShowNotifications(false)}
              onNotificationClick={handleNotificationClick}
              onMarkAllRead={handleMarkAllRead}
            />
          )}
        </div>

        {/* Profile Summary Trigger */}
        <button
          onClick={() => navigate("/profile")}
          className="flex items-center gap-3 bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 hover:bg-slate-800 transition mx-1"
        >
          <div className="w-10 h-10 rounded-full bg-gradient-to-r from-cyan-500 to-blue-600 flex items-center justify-center text-white font-bold select-none">
            {userData.name?.[0]?.toUpperCase() || "U"}
          </div>
          <div className="text-left hidden sm:block">
            <p className="text-white text-sm font-semibold truncate max-w-[120px]">
              {/* Updated identity output token */}
              {userData.name || "User"}
            </p>
            {/* Updated context display tier badge */}
            <p className="text-gray-500 text-[11px] mt-0.5">Genesis Member</p>
          </div>
        </button>
      </div>
    </div>
  );
}

export default Topbar;