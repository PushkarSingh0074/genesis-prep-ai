import { useState, useRef } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import toast from "react-hot-toast";
import GenesisOrbMini from "./GenesisOrbMini";
import {
  FaHome,
  FaMicrophone,
  FaHistory,
  FaChartLine,
  FaTrophy,
  FaUser,
  FaCog,
  FaChevronRight,
  FaSignOutAlt,
} from "react-icons/fa";

function Sidebar() {
  const [collapsed, setCollapsed] = useState(true);
  const closeTimer = useRef(null);
  
  const location = useLocation();
  const navigate = useNavigate();
  const { logout } = useAuth();

  const navItems = [
    { name: "Dashboard", path: "/dashboard", icon: <FaHome /> },
    { name: "Analytics", path: "/analytics", icon: <FaChartLine /> },
    { name: "History", path: "/history", icon: <FaHistory /> },
    { name: "Achievements", path: "/achievements", icon: <FaTrophy /> },
    { name: "Profile", path: "/profile", icon: <FaUser /> },
    { name: "Settings", path: "/settings", icon: <FaCog /> },
  ];

  // Debounced sidebar state controls
  const expandSidebar = () => {
    clearTimeout(closeTimer.current);
    setCollapsed(false);
  };

  const collapseSidebar = () => {
    closeTimer.current = setTimeout(() => {
      setCollapsed(true);
    }, 250);
  };

  const handleLogout = () => {
    if (!window.confirm("Are you sure you want to log out?")) return;
    logout();
    toast.success("Logged out successfully!");
    navigate("/login", { replace: true });
  };

  return (
    <aside
      onMouseEnter={expandSidebar}
      onMouseLeave={collapseSidebar}
      className={`
        ${collapsed ? "w-20" : "w-64"}
        bg-slate-950
        border-r
        border-slate-800
        flex
        flex-col
        transition-all
        duration-300
        ease-in-out
        h-screen
      `}
    >
      {/* Logo Section */}
      <div className="p-6 border-b border-slate-800 flex items-center h-20">
        <div
          className={`flex items-center ${
            collapsed ? "justify-center" : "justify-start"
          } gap-3 w-full`}
        >
          <div className="flex-shrink-0">
            <GenesisOrbMini />
          </div>
          <div
            className={`
              overflow-hidden
              transition-all
              duration-300
              whitespace-nowrap
              ${collapsed ? "opacity-0 w-0 pointer-events-none" : "opacity-100 w-40"}
            `}
          >
            <h1 className="text-xl font-bold text-white tracking-tight">
              Genesis AI
            </h1>
            <p className="text-xs text-gray-400">
              Interview Coach
            </p>
          </div>
        </div>
      </div>

      {/* Start Interview Container */}
      <div className="p-4 flex justify-center items-center">
        <Link
          to="/interview-mode"
          title={collapsed ? "Start Interview" : ""}
          className={`
            rounded-xl
            bg-gradient-to-r
            from-cyan-500
            to-blue-600
            font-semibold
            text-white
            transition-all
            duration-300
            hover:scale-[1.02]
            ${
              collapsed
                ? "w-12 h-12 flex items-center justify-center"
                : "w-full py-3 px-4 flex items-center justify-center gap-3"
            }
          `}
        >
          <FaMicrophone className="text-lg flex-shrink-0" />
          <span
            className={`
              overflow-hidden
              whitespace-nowrap
              transition-all
              duration-300
              ${collapsed ? "opacity-0 w-0 pointer-events-none" : "opacity-100 w-auto"}
            `}
          >
            Start Interview
          </span>
        </Link>
      </div>

      {/* Navigation Links */}
      <div className="flex-1 px-4 space-y-2 overflow-y-auto overflow-x-hidden">
        {navItems.map((item) => {
          const active = location.pathname === item.path;

          return (
            <Link
              key={item.path}
              to={item.path}
              title={collapsed ? item.name : ""}
              className={`
                flex
                items-center
                ${collapsed ? "justify-center" : "justify-between"}
                rounded-xl
                px-4
                py-3
                transition-all
                duration-300
                ${
                  active
                    ? "bg-cyan-500/10 border border-cyan-500 text-cyan-300"
                    : "border border-transparent text-gray-400 hover:bg-slate-900 hover:text-white"
                }
              `}
            >
              <div className="flex items-center gap-3 min-w-0">
                <span className="text-lg flex-shrink-0">{item.icon}</span>
                <span
                  className={`
                    font-medium
                    overflow-hidden
                    whitespace-nowrap
                    transition-all
                    duration-300
                    ${collapsed ? "opacity-0 w-0 pointer-events-none" : "opacity-100 w-auto"}
                  `}
                >
                  {item.name}
                </span>
              </div>

              {active && !collapsed && (
                <FaChevronRight className="text-xs flex-shrink-0 ml-2" />
              )}
            </Link>
          );
        })}
      </div>

      {/* Footer Details */}
      <div className="border-t border-slate-800 p-4 space-y-4">
        {/* Status Tracker */}
        <div className="rounded-xl bg-slate-900 p-3 flex flex-col items-center justify-center min-h-[52px] transition-all duration-300">
          {collapsed ? (
            <div className="relative flex h-3 w-3 my-1">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-cyan-500" title="AI Engine Online"></span>
            </div>
          ) : (
            <div className="w-full transition-all duration-300">
              <p className="text-xs text-gray-500">AI Engine</p>
              <p className="text-cyan-400 font-semibold mt-1 flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-cyan-400 inline-block animate-pulse" />
                Online
              </p>

              <div className="w-full h-1.5 rounded-full bg-slate-800 mt-3 overflow-hidden">
                <div className="h-full w-full bg-gradient-to-r from-cyan-400 to-blue-600 rounded-full" />
              </div>

              <p className="text-[10px] text-gray-500 mt-2">Version 1.0.0</p>
            </div>
          )}
        </div>

        {/* Logout Action */}
        <button
          onClick={handleLogout}
          title={collapsed ? "Logout" : ""}
          className={`
            border
            border-red-500/30
            bg-red-500/10
            text-red-400
            hover:bg-red-500
            hover:text-white
            transition-all
            duration-300
            font-medium
            rounded-xl
            ${
              collapsed
                ? "w-12 h-12 mx-auto flex items-center justify-center"
                : "w-full py-3 px-4 flex items-center justify-center gap-3"
            }
          `}
        >
          <FaSignOutAlt className="text-lg flex-shrink-0" />
          <span
            className={`
              overflow-hidden
              whitespace-nowrap
              transition-all
              duration-300
              ${collapsed ? "opacity-0 w-0 pointer-events-none" : "opacity-100 w-auto"}
            `}
          >
            Logout
          </span>
        </button>
      </div>
    </aside>
  );
}

export default Sidebar;