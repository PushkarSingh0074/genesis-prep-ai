import { Routes, Route, Navigate } from "react-router-dom";

// Protected Route Guard
import ProtectedRoute from "./components/ProtectedRoute";

// Components
import WelcomeScreen from "./components/WelcomeScreen"; // 👈 Step 1: Added WelcomeScreen import

// Pages Components
import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import InterviewMode from "./pages/InterviewMode";
import InterviewOptions from "./pages/InterviewOptions";
import InterviewLoading from "./pages/InterviewLoading";
import Interview from "./pages/Interview";
import Results from "./pages/Results";
import Analytics from "./pages/Analytics";
import History from "./pages/History";
import Achievements from "./pages/Achievements";
import Profile from "./pages/Profile";
import Settings from "./pages/Settings";
import AIBoot from "./pages/AIBoot";

function App() {
  // Check active token stream state for predictive routing fallback loops
  const hasToken = localStorage.getItem("token");

  return (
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
  );
}

export default App;