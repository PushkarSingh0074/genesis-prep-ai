import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import { motion } from "framer-motion";
import { useAuth } from "../context/AuthContext";
import toast from "react-hot-toast";
import {
  FaUser,
  FaEnvelope,
  FaLock,
  FaEye,
  FaEyeSlash,
} from "react-icons/fa";

import Logo from "../components/Logo";
function Register() {
  const navigate = useNavigate();
  const { login: authLogin } = useAuth();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleRegister = async (e) => {
    e.preventDefault();

    try {
      setLoading(true);
      const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

      const res = await axios.post(`${API_URL}/api/auth/register`, {
        name: fullName.trim(), // ⚡ Fixed: Maps 'fullName' to the backend expected field 'name'
        email: email.trim().toLowerCase(),
        password,
      });

      if (res.data?.success && res.data?.user) {
        // Cache credentials and session user fields cleanly to disk
        localStorage.setItem("token", res.data.token);
        localStorage.setItem("user", JSON.stringify(res.data.user));

        // Synchronize context hooks
        authLogin(res.data.user, res.data.token);
        
        toast.success("Account created successfully! Welcome aboard. 🚀");
        
        setTimeout(() => {
          navigate("/dashboard"); // 👈 Updated path
        }, 800);
      }
    } catch (err) {
      console.error("Registration flow breakdown:", err);
      toast.error(err.response?.data?.message || "Registration Failed. Please verify your fields.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex justify-center items-center px-6 select-none">

      <motion.form
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        onSubmit={handleRegister}
        className="w-full max-w-md rounded-3xl border border-slate-800 bg-slate-900 p-6 sm:p-8 shadow-2xl"
      >
        <Link to="/" className="mb-6 flex justify-center"><Logo /></Link>
        <h1 className="text-3xl sm:text-4xl font-bold text-white tracking-tight">
          Create Account
        </h1>

        <p className="text-gray-400 mt-3 text-sm font-medium">
          Start your AI Interview journey today.
        </p>

        {/* Name */}
        <div className="mt-8">
          <label className="text-gray-300 text-xs font-bold uppercase tracking-wider">
            Full Name
          </label>

          <div className="mt-2 flex items-center rounded-xl bg-slate-800 border border-slate-700/50 px-4 focus-within:border-cyan-500/50 transition">
            <FaUser className="text-cyan-400 flex-shrink-0" />
            <input
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="John Doe"
              className="w-full bg-transparent outline-none px-4 py-4 text-white text-sm"
            />
          </div>
        </div>

        {/* Email */}
        <div className="mt-6">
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
            Choose Password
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
              {showPassword ? <FaEyeSlash className="text-base" /> : <FaEye className="text-base" />}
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
          {loading ? "Creating Account..." : "Register Account"}
        </motion.button>

        <p className="mt-8 text-center text-sm text-gray-400 font-medium">
          Already have an account?{" "}
          <Link
            to="/login"
            className="text-cyan-400 hover:text-cyan-300 transition font-semibold"
          >
            Log In
          </Link>
        </p>
      </motion.form>
    </div>
  );
}

export default Register;