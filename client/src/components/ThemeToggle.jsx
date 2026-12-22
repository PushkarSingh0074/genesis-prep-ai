import { useState } from "react";
import { FaSun, FaMoon } from "react-icons/fa";
import { getTheme, applyTheme } from "../utils/theme";

export default function ThemeToggle({ className = "" }) {
  const [theme, setTheme] = useState(getTheme);
  const toggle = () => {
    const next = theme === "dark" ? "light" : "dark";
    applyTheme(next);
    setTheme(next);
  };
  return (
    <button
      type="button"
      onClick={toggle}
      title={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
      aria-label="Toggle light or dark mode"
      className={`flex h-9 w-9 items-center justify-center rounded-xl text-slate-400 transition hover:bg-slate-800 hover:text-white ${className}`}
    >
      {theme === "dark" ? <FaSun /> : <FaMoon />}
    </button>
  );
}
