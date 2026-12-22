import { lazy, Suspense } from "react";
import { Routes, Route, Navigate, useLocation } from "react-router-dom";
import { motion } from "framer-motion";

// Protected Route Guard
import ProtectedRoute from "./components/ProtectedRoute";

// Components
const WelcomeScreen = lazy(() => import("./components/WelcomeScreen")); // 👈 Step 1: Added WelcomeScreen import

// Pages Components
const Home = lazy(() => import("./pages/Home"));
const Login = lazy(() => import("./pages/Login"));
const Register = lazy(() => import("./pages/Register"));
const InterviewMode = lazy(() => import("./pages/InterviewMode"));
const InterviewOptions = lazy(() => import("./pages/InterviewOptions"));
const InterviewLoading = lazy(() => import("./pages/InterviewLoading"));
const Interview = lazy(() => import("./pages/Interview"));
const Results = lazy(() => import("./pages/Results"));
const Analytics = lazy(() => import("./pages/Analytics"));
const History = lazy(() => import("./pages/History"));
const Achievements = lazy(() => import("./pages/Achievements"));
const Profile = lazy(() => import("./pages/Profile"));
const Settings = lazy(() => import("./pages/Settings"));
const AIBoot = lazy(() => import("./pages/AIBoot"));

function App() {
  const { pathname } = useLocation();
  // Check active token stream state for predictive routing fallback loops

  return (
    <Suspense fallback={<div className="min-h-screen bg-[#030712]" />}>
    <motion.div key={pathname} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.25, ease: "easeOut" }}>
    <Routes>
      {/* ================= PUBLIC ROUTES ================= */}
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      
      {/* 👈 Step 2: Set WelcomeScreen as the public/root landing page */}
      <Route path="/" element={<WelcomeScreen />} />

      {/* ================= PROTECTED ROUTES ================= */}
      {/* 👈 Step 3: Moved dashboard (<Home />) to /dashboard */}
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <Home />
          </ProtectedRoute>
        }
      />

      <Route
        path="/ai-boot"
        element={
          <ProtectedRoute>
            <AIBoot />
          </ProtectedRoute>
        }
      />

      <Route
        path="/interview-mode"
        element={
          <ProtectedRoute>
            <InterviewMode />
          </ProtectedRoute>
        }
      />

      <Route
        path="/interview-options"
        element={
          <ProtectedRoute>
            <InterviewOptions />
          </ProtectedRoute>
        }
      />

      <Route
        path="/interview-loading"
        element={
          <ProtectedRoute>
            <InterviewLoading />
          </ProtectedRoute>
        }
      />

      <Route
        path="/interview"
        element={
          <ProtectedRoute>
            <Interview />
          </ProtectedRoute>
        }
      />

      {/* Standard State-passed routing path container definition */}
      <Route
        path="/results"
        element={
          <ProtectedRoute>
            <Results />
          </ProtectedRoute>
        }
      />

      {/* ⚡ Condition Met: Explicit dynamic route hook to match parameterized clicking tracking links */}
      <Route
        path="/results/:id"
        element={
          <ProtectedRoute>
            <Results />
          </ProtectedRoute>
        }
      />

      <Route
        path="/analytics"
        element={
          <ProtectedRoute>
            <Analytics />
          </ProtectedRoute>
        }
      />

      <Route
        path="/history"
        element={
          <ProtectedRoute>
            <History />
          </ProtectedRoute>
        }
      />

      <Route
        path="/achievements"
        element={
          <ProtectedRoute>
            <Achievements />
          </ProtectedRoute>
        }
      />

      <Route
        path="/profile"
        element={
          <ProtectedRoute>
            <Profile />
          </ProtectedRoute>
        }
      />

      <Route
        path="/settings"
        element={
          <ProtectedRoute>
            <Settings />
          </ProtectedRoute>
        }
      />

      {/* ================= FALLBACK ROUTING ================= */}
      {/* 👈 Step 4: Fallback updated to catch unknown paths and send users to "/" */}
      <Route 
        path="*" 
        element={<Navigate to="/" replace />} 
      />
    </Routes>
    </motion.div>
    </Suspense>
  );
}

export default App;