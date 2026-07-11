import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import { motion } from "framer-motion";
import { useAuth } from "../context/AuthContext";
import toast, { Toaster } from "react-hot-toast";
import {
  FaEnvelope,
  FaLock,
  FaEye,
  FaEyeSlash,
  FaArrowRight,
} from "react-icons/fa";

function Login() {
  const navigate = useNavigate();
  const { login: authLogin } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  // ⚡ Helper: Extract and format a beautiful name directly from the email prefix
  const extractNameFromEmail = (emailStr) => {
    if (!emailStr) return "User";
    const prefix = emailStr.split("@")[0]; // Grab everything before the @
    
    return prefix
      .replace(/[._-]/g, " ") // Turn dots, underscores, and dashes into spaces
      .replace(/\d+/g, "") // Remove any numbers (e.g., john55 -> john)
      .trim()
      .split(" ")
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1)) // Capitalize names
      .join(" ");
  };

  const handleLogin = async (e) => {
    e.preventDefault();

    try {
      // ✅ Fixed Bug: Replaced loading(true) with the valid setLoading hooks state manipulator
      setLoading(true);
      const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";
      const cleanEmail = email.trim().toLowerCase();
      
      const res = await axios.post(`${API_URL}/api/auth/login`, {
        email: cleanEmail,
        password,
      });

      if (res.data?.success && res.data?.user) {
        const userPayload = { ...res.data.user };

        // ⚡ Dynamic Name Extraction Extraction Rule
        if (!userPayload.name || userPayload.name.toLowerCase() === "candidate") {
          userPayload.name = extractNameFromEmail(cleanEmail);
        }

        // Secure State Synchronization to local disk
        localStorage.setItem("token", res.data.token);
        localStorage.setItem("user", JSON.stringify(userPayload));

        // Update the top-level Auth Context state engine
        authLogin(userPayload, res.data.token);
        
       toast.success(`Welcome back, ${userPayload.name}! 🎉`, {
  duration: 1500,
});
        
       setTimeout(() => {
  toast.dismiss();
  navigate("/dashboard");
}, 1500);
      } else {
        throw new Error("Authentication response schema mismatch.");
      }

    } catch (err) {
      console.error("Login sequence interruption:", err);
      toast.error(err.response?.data?.message || "Invalid credentials. Verify fields and retry.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-black flex justify-center items-center px-6 select-none">
      <Toaster position="top-right" reverseOrder={false} />

      <motion.form
        initial={{ opacity: 0, y: 25 }}
        animate={{ opacity: 1, y: 0 }}
        onSubmit={handleLogin}
        className="w-full max-w-md rounded-3xl bg-slate-900 border border-slate-800 p-8 shadow-2xl"
      >
        <h1 className="text-4xl font-bold text-white tracking-tight">
          Welcome Back
        </h1>

        <p className="text-gray-400 mt-3 text-sm font-medium">
          Login to continue your AI Interview journey.
        </p>

        {/* Email */}
        <div className="mt-8">
          <label className="text-gray-300 text-xs font-bold uppercase tracking-wider">
            Email Address
          </label>

          <div className="mt-2 flex items-center rounded-xl bg-slate-800 border border-slate-700/50 px-4 focus-within:border-cyan-500/50 transition">
            <FaEnvelope className="text-cyan-400 flex-shrink-0" />

            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@company.com"
              className="w-full bg-transparent outline-none px-4 py-4 text-white text-sm"
            />
          </div>
        </div>

        {/* Password */}
        <div className="mt-6">
          <label className="text-gray-300 text-xs font-bold uppercase tracking-wider">
            Account Password
          </label>

          <div className="mt-2 flex items-center rounded-xl bg-slate-800 border border-slate-700/50 px-4 focus-within:border-cyan-500/50 transition">
            <FaLock className="text-cyan-400 flex-shrink-0" />

            <input
              type={showPassword ? "text" : "password"}
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full bg-transparent outline-none px-4 py-4 text-white text-sm font-mono"
            />

            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="text-gray-400 hover:text-white transition focus:outline-none"
            >
              {showPassword ? (
                <FaEyeSlash className="text-base" />
              ) : (
                <FaEye className="text-base" />
              )}
            </button>
          </div>
        </div>

        {/* Submit */}
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          disabled={loading}
          type="submit"
          className="mt-8 w-full rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 py-4 text-white font-bold tracking-wide text-sm shadow-lg hover:shadow-cyan-500/10 transition disabled:opacity-50"
        >
          {loading ? "Signing In..." : "Log In to Account"}
        </motion.button>

        <p className="mt-8 text-center text-sm text-gray-400 font-medium">
          Don't have an account?{" "}
          <Link
            to="/register"
            className="text-cyan-400 hover:text-cyan-300 transition font-semibold"
          >
            Create one here
          </Link>
        </p>

        <div className="mt-8 flex justify-center">
          <FaArrowRight className="text-cyan-500/60 text-xs animate-pulse" />
        </div>
      </motion.form>
    </div>
  );
}

export default Login;