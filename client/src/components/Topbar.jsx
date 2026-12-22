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
import NotificationDropdown from "./NotificationDropdown";

import ThemeToggle from "./ThemeToggle";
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

        // Respect the alert toggles from the Settings page
        let prefs = {};
        try { prefs = JSON.parse(localStorage.getItem("settings")) || {}; } catch { /* use defaults */ }
        const off = {
          interview: prefs.interviewNotifications === false,
          score: prefs.interviewNotifications === false,
          achievement: prefs.achievementNotifications === false,
          resume: prefs.resumeNotifications === false,
        };
        setNotifications((data.notifications || []).filter((n) => !off[n.type]));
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
    <div className="relative z-[100] flex w-full items-center justify-between gap-3 border-b border-slate-800 bg-slate-950/55 px-4 py-3 sm:gap-6 sm:px-6 backdrop-blur-xl lg:px-10">
      
      {/* Page title: plain text, no icon/underline/animation noise */}
      <h1 className="min-w-0 truncate text-xl font-semibold tracking-tight text-white">
        {currentPage.title}
      </h1>

      {/* Right Controls */}
      <div className="flex items-center gap-2">
        <ThemeToggle />
        {/* Streak: small chip, only when there is one */}
        {(userData.currentStreak || 0) > 0 && (
          <div className="flex items-center gap-1.5 text-sm font-medium text-orange-300" title="Day streak">
            <FaFire /> {userData.currentStreak}
          </div>
        )}

        {/* Notifications Control Section */}
        <div ref={notificationRef} className="relative z-[200]">
          <button
            onClick={() => setShowNotifications(!showNotifications)}
            className="relative p-3 rounded-xl hover:bg-slate-900 transition"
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
          className="flex items-center gap-3 rounded-xl px-2 py-1.5 hover:bg-slate-900 transition"
        >
          <div className="w-9 h-9 rounded-full bg-cyan-500 text-slate-950 flex items-center justify-center text-white font-bold select-none">
            {userData.name?.[0]?.toUpperCase() || "U"}
          </div>
          <p className="hidden sm:block text-white text-sm font-medium truncate max-w-[120px]">
            {userData.name || "User"}
          </p>
        </button>
      </div>
    </div>
  );
}

export default Topbar;