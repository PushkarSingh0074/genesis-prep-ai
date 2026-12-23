import { useState, useRef } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import toast from "react-hot-toast";
import { LogoMark } from "./Logo";
import {
  FaHome,
    FaHistory,
  FaChartLine,
  FaTrophy,
  FaUser,
  FaCog,
  FaChevronRight,
  FaSignOutAlt,
} from "react-icons/fa";

import { confirmAction } from "./ConfirmDialog";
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

  const handleLogout = async () => {
    if (!(await confirmAction("Log out of Genesis Prep AI?", "Log out"))) return;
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
        max-md:fixed max-md:inset-x-0 max-md:bottom-0 max-md:z-40 max-md:h-16 max-md:w-full
        max-md:flex-row max-md:items-center max-md:border-r-0 max-md:border-t
      `}
    >
      {/* Logo Section */}
      <div className="p-6 border-b border-slate-800 flex items-center h-20 max-md:hidden">
        <div
          className={`flex items-center ${
            collapsed ? "justify-center" : "justify-start"
          } gap-3 w-full`}
        >
          <div className="flex-shrink-0">
            <LogoMark size={36} />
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
              Genesis Prep
            </h1>
            <p className="text-xs text-gray-400">
              Interview Coach
            </p>
          </div>
        </div>
      </div>

      {/* Navigation Links */}
      <div className="flex-1 px-4 space-y-2 overflow-y-auto overflow-x-hidden max-md:flex max-md:space-y-0 max-md:overflow-visible max-md:px-1 max-md:justify-around max-md:min-w-0">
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
                max-md:px-0 max-md:py-2.5 max-md:flex-1 max-md:min-w-0 max-md:justify-center
                transition-all
                duration-300
                ${
                  active
                    ? "bg-slate-900 border border-transparent text-cyan-300"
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
      <div className="border-t border-slate-800 p-4 space-y-4 max-md:border-t-0 max-md:p-0 max-md:pr-1 max-md:shrink-0">
        {/* Logout Action */}
        <button
          onClick={handleLogout}
          title={collapsed ? "Logout" : ""}
          className={`
            text-gray-500
            hover:bg-slate-900
            hover:text-red-400
            transition-all
            duration-300
            font-medium
            rounded-xl
            ${
              collapsed
                ? "w-12 h-12 mx-auto flex items-center justify-center max-md:w-10 max-md:h-10"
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