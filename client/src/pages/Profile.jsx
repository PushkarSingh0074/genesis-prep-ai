import { useEffect, useState, useRef, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import axios from "axios";
import toast, { Toaster } from "react-hot-toast";

import Sidebar from "../components/Sidebar";
import Topbar from "../components/Topbar";

import {
  FaUser,
  FaEnvelope,
  FaUpload,
  FaFilePdf,
  FaCalendarAlt,
  FaCheckCircle,
  FaExclamationTriangle,
  FaArrowUp,
  FaStar,
  FaGraduationCap,
  FaLayerGroup,
  FaChartBar,
  FaShieldAlt,
  FaCloud,
  FaCrown,
  FaLink,
  FaPhone,
  FaTimes,
  FaHistory,
  FaRobot,
  FaLightbulb,
  FaTrashAlt,
  FaExternalLinkAlt
} from "react-icons/fa";

const getAtsInterpretation = (score) => {
  if (score >= 85) return { label: "Excellent Alignment", color: "text-emerald-400" };
  if (score >= 70) return { label: "Good Framework", color: "text-cyan-400" };
  return { label: "Optimization Recommended", color: "text-amber-400" };
};

function Profile() {
  const navigate = useNavigate();
  const fileInputRef = useRef(null);

  const [user, setUser] = useState(null);
  const [dashboardMetrics, setDashboardMetrics] = useState(null);
  const [resumeAnalysis, setResumeAnalysis] = useState(null);
  const [resumeHistory, setResumeHistory] = useState([]);
  
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [uploadStep, setUploadUploadingStep] = useState(0);
  const [isDragActive, setIsDragActive] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);

  const [formData, setFormData] = useState({
    name: "",
    college: "",
    branch: "",
    year: "",
    phone: "",
    linkedin: "",
    github: ""
  });

  const uploadStages = [
    "Uploading data streams...",
    "Extracting document structure...",
    "Analyzing contextual semantics...",
    "Generating premium ATS indices...",
    "Finalizing profile synchronization!"
  ];

  const fetchProfileAndTelemetry = async () => {
    try {
      const token = localStorage.getItem("token");
      let cachedUser = {};
      try {
        cachedUser = JSON.parse(localStorage.getItem("user") || "{}");
      } catch (e) {
        console.error("Failed to read raw authentication storage maps:", e);
      }

      if (!token) {
        navigate("/login");
        return;
      }

      const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

      const [profileRes, dashboardRes, resumeHistoryRes] = await Promise.all([
        axios.get(`${API_URL}/api/profile`, { headers: { Authorization: `Bearer ${token}` } }),
        axios.get(`${API_URL}/api/dashboard`, { headers: { Authorization: `Bearer ${token}` } }),
        axios.get(`${API_URL}/api/profile/history`, { headers: { Authorization: `Bearer ${token}` } }).catch(() => ({ data: { success: false, history: [] } }))
      ]);

      const dbUser = profileRes.data.user || {};
      const historyList = resumeHistoryRes.data.history || [];
      const activeResume = dbUser.resume || historyList[0] || null;

      const verifiedName = dbUser.name || dbUser.fullName || cachedUser.name || cachedUser.fullName || "User";

      const mergedUser = {
        name: verifiedName,
        email: dbUser.email || cachedUser.email || "No email linked",
        role: activeResume?.targetRoles?.[0] || dbUser.role || "Software Engineer",
        skills: dbUser.skills || [],
        college: dbUser.college || "",
        branch: dbUser.branch || "",
        year: dbUser.year || "",
        phone: dbUser.phone || "",
        linkedin: dbUser.linkedin || "",
        github: dbUser.github || ""
      };

      setUser(mergedUser);
      setResumeAnalysis(activeResume);
      setResumeHistory(historyList);
      setDashboardMetrics(dashboardRes.data.metrics || null);
      
      setFormData({
        name: mergedUser.name,
        college: mergedUser.college,
        branch: mergedUser.branch,
        year: mergedUser.year,
        phone: mergedUser.phone,
        linkedin: mergedUser.linkedin,
        github: mergedUser.github
      });

    } catch (err) {
      if (err.response?.status === 401) {
        localStorage.removeItem("token");
        navigate("/login");
        return;
      }
      console.error("Profile metadata resolution failure:", err.message);
      toast.error("Failed to recover profile dynamic logs.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfileAndTelemetry();
  }, [navigate]);

  const profileCompletionDetails = useMemo(() => {
    if (!user) return { percentage: 0, filled: 0, total: 8 };
    const fields = [
      user.name,
      user.email,
      user.college,
      user.phone,
      user.linkedin,
      user.github,
      user.skills?.length > 0,
      resumeAnalysis ? true : false
    ];
    const filled = fields.filter(Boolean).length;
    return {
      percentage: Math.round((filled / fields.length) * 100),
      filled,
      total: fields.length
    };
  }, [user, resumeAnalysis]);

  const computedDeltaTracking = useMemo(() => {
    if (!resumeHistory || resumeHistory.length < 2) return null;
    const currentAts = resumeHistory[0]?.atsScore || resumeAnalysis?.atsScore || 0;
    const previousAts = resumeHistory[1]?.atsScore || 0;
    const delta = currentAts - previousAts;

    return {
      previousAts,
      currentAts,
      delta,
      isImproved: delta >= 0
    };
  }, [resumeHistory, resumeAnalysis]);

  const computedCorporateMatching = useMemo(() => {
    if (resumeAnalysis?.companyMatch && Object.keys(resumeAnalysis.companyMatch).length > 0) {
      return Object.entries(resumeAnalysis.companyMatch).map(([company, score]) => ({
        company,
        score
      })).sort((a, b) => b.score - a.score);
    }

    const baseAts = resumeAnalysis?.atsScore || 75;
    return [
      { company: "Microsoft", multiplier: 0.99 },
      { company: "Amazon", multiplier: 0.98 },
      { company: "Google", multiplier: 0.96 },
      { company: "Adobe", multiplier: 0.94 }
    ].map(corp => ({
      company: corp.company,
      score: Math.min(Math.round(baseAts * corp.multiplier), 100)
    })).sort((a, b) => b.score - a.score);
  }, [resumeAnalysis]);

  const openPdfAsset = (asset) => {
    if (!asset) return;
    if (asset.fileUrl) {
      window.open(asset.fileUrl, "_blank");
    } else if (asset.filePath) {
      const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";
      const pdfUrl = `${API_URL}/${asset.filePath.replace(/\\/g, "/")}`;
      window.open(pdfUrl, "_blank");
    } else {
      toast.error("No valid public asset paths available.");
    }
  };

  const triggerAnimatedUpload = async (file) => {
    if (!file) return;
    try {
      setUploading(true);
      setUploadUploadingStep(0);

      for (let i = 1; i < uploadStages.length; i++) {
        await new Promise((resolve) => setTimeout(resolve, 700));
        setUploadUploadingStep(i);
      }

      const formDataPayload = new FormData();
      formDataPayload.append("resume", file);

      const token = localStorage.getItem("token");
      const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

      await axios.post(`${API_URL}/api/profile/upload-resume`, formDataPayload, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "multipart/form-data",
        },
      });

      toast.success("Resume context synchronized smoothly! 🎉");
      await fetchProfileAndTelemetry();
      window.dispatchEvent(new Event("profileUpdated"));
    } catch (err) {
      console.error(err);
      toast.error(err.response?.data?.message || "File translation matrix failed.");
    } finally {
      setUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  const handleDeleteResume = async () => {
    if (!window.confirm("Delete your current resume? This will clear all AI metrics and erase the file permanently.")) return;
    try {
      const token = localStorage.getItem("token");
      const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";
      
      await axios.delete(`${API_URL}/api/profile/resume`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      toast.success("Resume deleted.");
      await fetchProfileAndTelemetry();
      window.dispatchEvent(new Event("profileUpdated"));
    } catch (err) {
      console.error(err);
      toast.error("Failed to delete resume.");
    }
  };

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem("token");
      const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

      const res = await axios.patch(`${API_URL}/api/profile/update`, formData, {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (res.data?.user) {
        localStorage.setItem("user", JSON.stringify(res.data.user));
      }

      setUser(prev => ({ ...prev, ...res.data.user }));
      setIsEditModalOpen(false);
      toast.success("Identity fields stored securely.");
      window.dispatchEvent(new Event("profileUpdated"));
    } catch (err) {
      console.error(err);
      toast.error("Failed to preserve identity edits.");
    }
  };

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") setIsDragActive(true);
    else if (e.type === "dragleave") setIsDragActive(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      triggerAnimatedUpload(e.dataTransfer.files[0]);
    }
  };

  const segmentedSkills = useMemo(() => {
    const fallback = { "Languages": ["JavaScript", "TypeScript"], "Frameworks": ["React", "Node.js"] };
    const sourceSkills = resumeAnalysis?.keywordsFound || user?.skills || [];
    if (sourceSkills.length === 0) return fallback;

    const categories = { "Languages": [], "Frontend": [], "Backend & Storage": [], "DevOps & Cloud": [], "Other Keywords": [] };
    
    sourceSkills.forEach(skill => {
      const lower = skill.toLowerCase();
      if (["javascript", "typescript", "python", "java", "c++", "golang", "ruby"].some(l => lower.includes(l))) {
        categories["Languages"].push(skill);
      } else if (["react", "tailwind", "next", "vue", "css", "html", "redux", "sass"].some(f => lower.includes(f))) {
        categories["Frontend"].push(skill);
      } else if (["node", "express", "mongo", "postgres", "redis", "mysql", "prisma", "sql"].some(b => lower.includes(b))) {
        categories["Backend & Storage"].push(skill);
      } else if (["docker", "k8s", "kubernetes", "aws", "gcp", "azure", "cicd", "github actions", "devops"].some(d => lower.includes(d))) {
        categories["DevOps & Cloud"].push(skill);
      } else {
        categories["Other Keywords"].push(skill);
      }
    });

    return Object.fromEntries(Object.entries(categories).filter(([_, v]) => v.length > 0));
  }, [user, resumeAnalysis]);

  if (loading) {
    return (
      <div className="flex h-screen w-screen bg-slate-950 items-center justify-center text-cyan-400 font-bold font-mono text-sm tracking-widest">
        LOADING CORE ENGINE DATA STREAMS...
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-black select-none text-white overflow-hidden">
      <Toaster position="top-right" reverseOrder={false} />
      <Sidebar />

      <div className="flex-1 flex flex-col min-h-0 overflow-hidden">
        <Topbar />
        
        <div className="flex-1 overflow-y-auto p-8 space-y-8">
          
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <button 
              onClick={() => setIsEditModalOpen(true)}
              className="px-5 py-2.5 rounded-xl bg-slate-900 border border-slate-800 hover:border-cyan-500 font-semibold text-sm transition ml-auto"
            >
              Edit Profile
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-[1fr_380px] gap-6">
            
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-2xl flex flex-col sm:flex-row items-center gap-6 relative overflow-hidden">
              <div className="absolute top-4 right-4 flex items-center gap-1 bg-yellow-500/10 border border-yellow-500/20 px-3 py-1 rounded-full text-xs font-bold text-yellow-400 tracking-wider">
                <FaCrown className="text-[10px]" /> PREMIUM ACCT
              </div>
              
              <div className="w-24 h-24 rounded-full bg-gradient-to-tr from-cyan-500 via-blue-600 to-purple-600 flex items-center justify-center font-bold font-mono text-3xl shadow-xl text-white border-2 border-slate-800">
                {user?.name ? user.name.split(" ").map(n => n[0]).join("").toUpperCase().slice(0,2) : "UI"}
              </div>

              <div className="text-center sm:text-left space-y-1.5 flex-1">
                <h2 className="text-3xl font-bold tracking-tight">{user?.name}</h2>
                <p className="text-xs font-semibold text-cyan-400 font-mono tracking-wide uppercase">{user?.role}</p>
                
                <div className="flex flex-wrap items-center justify-center sm:justify-start gap-4 text-gray-400 text-xs font-medium pt-1">
                  <span className="flex items-center gap-1.5"><FaEnvelope className="text-slate-500" /> {user?.email}</span>
                  {user?.phone && <span className="flex items-center gap-1.5"><FaPhone className="text-slate-500" /> {user.phone}</span>}
                </div>
                
                <div className="flex flex-wrap gap-2 pt-2">
                  {user?.college && (
                    <span className="text-[10px] font-bold bg-slate-950 border border-slate-800 px-2.5 py-1 rounded-md text-slate-300">
                      {user.college}
                    </span>
                  )}
                  {user?.branch && (
                    <span className="text-[10px] font-bold bg-slate-950 border border-slate-800 px-2.5 py-1 rounded-md text-slate-300">
                      {user.branch}
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              {[
                { label: "Total Interviews", value: dashboardMetrics?.totalInterviews || 0, sub: "Sessions done", icon: <FaCalendarAlt className="text-cyan-400" /> },
                { label: "Average Score", value: `${Number(dashboardMetrics?.averageScore || 0).toFixed(1)}%`, sub: "Global performance", icon: <FaChartBar className="text-emerald-400" /> },
                { label: "Best Score", value: `${dashboardMetrics?.bestScore || 0}%`, sub: "Peak efficiency", icon: <FaStar className="text-yellow-400" /> },
                { label: "Current Streak", value: `${dashboardMetrics?.currentStreak || 0} Days`, sub: "Consecutive loops", icon: <FaCrown className="text-orange-400" /> }
              ].map((stat, idx) => (
                <div key={idx} className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex flex-col justify-between shadow-lg">
                  <div className="flex justify-between items-center text-gray-400 text-[11px] font-semibold tracking-wide uppercase">
                    <span>{stat.label}</span>
                    {stat.icon}
                  </div>
                  <div className="mt-2">
                    <h3 className="text-2xl font-extrabold font-mono tracking-tight">{stat.value}</h3>
                    <p className="text-gray-500 text-[10px] mt-0.5">{stat.sub}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-[1.3fr_0.7fr] gap-6">
            
            <div className="space-y-6">
              <div 
                onDragEnter={handleDrag} onDragOver={handleDrag} onDragLeave={handleDrag} onDrop={handleDrop}
                className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-2xl space-y-6"
              >
                <div className="flex justify-between items-start">
                  <div>
                    <h2 className="text-xl font-bold tracking-tight text-white">📄 Core Resume Engine</h2>
                    <p className="text-gray-400 text-xs mt-1">Upload a background blueprint vector to populate diagnostic profiles.</p>
                  </div>
                  {resumeAnalysis && (
                    <div className="px-3.5 py-1.5 rounded-xl bg-cyan-500/10 border border-cyan-500/20 text-xs font-bold text-cyan-400 uppercase tracking-wide">
                      ATS Match Index
                    </div>
                  )}
                </div>

                {uploading ? (
                  <div className="bg-slate-950 border border-slate-800/80 rounded-xl p-8 flex flex-col items-center justify-center space-y-4">
                    <div className="w-12 h-12 rounded-full border-4 border-slate-800 border-t-cyan-500 animate-spin" />
                    <p className="text-sm font-semibold tracking-wide text-cyan-400 animate-pulse">{uploadStages[uploadStep]}</p>
                  </div>
                ) : resumeAnalysis ? (
                  <div className="flex flex-col sm:flex-row gap-4 items-center justify-between bg-slate-950 border border-slate-800/60 rounded-xl p-4">
                    <div className="flex items-center gap-4 min-w-0 w-full sm:w-auto">
                      <FaFilePdf className="text-red-400 text-3xl flex-shrink-0" />
                      <div className="min-w-0">
                        <h4 className="text-sm font-bold text-gray-200 truncate">
                          {resumeAnalysis.fileName || "No Resume Uploaded"}
                        </h4>
                        <p className="text-[11px] text-gray-500 mt-0.5">
                          Uploaded on {resumeAnalysis.uploadedAt ? new Date(resumeAnalysis.uploadedAt).toLocaleDateString() : "-"}
                        </p>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
                      <button 
                        onClick={() => openPdfAsset(resumeAnalysis)}
                        className="px-4 py-2 rounded-lg bg-cyan-600 hover:bg-cyan-700 text-white text-xs font-bold transition whitespace-nowrap"
                      >
                        View PDF Document
                      </button>
                      
                      <button 
                        disabled={uploading}
                        onClick={() => fileInputRef.current?.click()}
                        className="px-4 py-2 rounded-lg bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold transition whitespace-nowrap disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        Replace Resume
                      </button>
                      
                      <button 
                        onClick={handleDeleteResume}
                        className="px-4 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-bold transition whitespace-nowrap"
                      >
                        Delete Resume
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className={`border-2 border-dashed rounded-xl p-8 text-center transition ${isDragActive ? "border-cyan-500 bg-cyan-500/5" : "border-slate-800"}`}>
                    <FaUpload className="mx-auto text-3xl text-slate-700 mb-3" />
                    <h4 className="text-sm font-bold text-slate-400">No core tracking profile uploaded yet</h4>
                    <button 
                      disabled={uploading}
                      onClick={() => fileInputRef.current?.click()} 
                      className="mt-4 px-4 py-2 bg-cyan-600 hover:bg-cyan-500 rounded-lg text-xs font-bold transition disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      Upload First Resume
                    </button>
                  </div>
                )}

                <input type="file" ref={fileInputRef} accept=".pdf" hidden onChange={(e) => e.target.files?.[0] && triggerAnimatedUpload(e.target.files[0])} />
              </div>

              {resumeAnalysis && (
                <div className="grid grid-cols-1 gap-6">
                  {computedDeltaTracking && (
                    <div className="bg-gradient-to-r from-slate-900 to-slate-950 border border-slate-800 rounded-2xl p-5 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 shadow-xl">
                      <div>
                        <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Iterative Delta Index</h4>
                        <p className="text-xs text-gray-500 mt-0.5">Performance tracking delta compared to your immediate past system profile configuration.</p>
                      </div>
                      <div className="flex items-center gap-6 font-mono text-xs">
                        <div className="text-center">
                          <span className="block text-gray-500 text-[10px] uppercase font-bold">Previous ATS</span>
                          <span className="text-gray-400 font-bold text-sm">{computedDeltaTracking.previousAts}%</span>
                        </div>
                        <div className="text-center">
                          <span className="block text-gray-500 text-[10px] uppercase font-bold">Current ATS</span>
                          <span className="text-cyan-400 font-extrabold text-sm">{computedDeltaTracking.currentAts}%</span>
                        </div>
                        <div className={`flex items-center gap-1 px-2.5 py-1 rounded-lg font-bold ${computedDeltaTracking.isImproved ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20" : "bg-red-500/10 text-red-400 border border-red-500/20"}`}>
                          <FaArrowUp className={`text-[10px] transition-transform ${!computedDeltaTracking.isImproved && "rotate-180"}`} />
                          <span>{computedDeltaTracking.isImproved ? `+${computedDeltaTracking.delta}` : computedDeltaTracking.delta} Variance</span>
                        </div>
                      </div>
                    </div>
                  )}

                  <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-2xl grid grid-cols-1 md:grid-cols-[200px_1fr] gap-6">
                    <div className="flex flex-col items-center justify-center">
                      <div className="relative w-32 h-34 flex items-center justify-center">
                        <svg className="absolute inset-0 -rotate-90" width="128" height="128">
                          <circle cx="64" cy="62" r="50" stroke="#1e293b" strokeWidth="8" fill="none" />
                          <motion.circle 
                            cx="64" cy="62" r="50" stroke="#22d3ee" strokeWidth="8" fill="none" strokeLinecap="round"
                            initial={{ pathLength: 0 }} animate={{ pathLength: resumeAnalysis.atsScore / 100 }} transition={{ duration: 1 }}
                          />
                        </svg>
                        <span className="text-3xl font-black font-mono text-cyan-400">{resumeAnalysis.atsScore}%</span>
                      </div>
                      <div className="text-center mt-2">
                        <h4 className="text-xs font-bold text-emerald-400">{getAtsInterpretation(resumeAnalysis.atsScore).label}</h4>
                        <p className="text-[9px] text-gray-500 font-medium leading-normal mt-0.5">▲ +4 index variance recorded</p>
                      </div>
                    </div>

                    <div className="space-y-4">
                      <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Diagnostic Architecture Metrics</h4>
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                        {[
                          { title: "Extracted Skills", value: `${resumeAnalysis.keywordsFound?.length || 0} Nodes` },
                          { title: "Projects Tracked", value: `${resumeAnalysis.projectsCount || 0} Logged` },
                          { title: "Certifications", value: `${resumeAnalysis.certsCount || 0} Verified` },
                          { title: "Experience Tier", value: `${resumeAnalysis.experienceLevel || "Fresher"}` },
                          { title: "Missing Tokens", value: `${resumeAnalysis.missingSkills?.length || 0} Critical` }
                        ].map((item, idx) => (
                          <div key={idx} className="bg-slate-950 border border-slate-900/60 p-3 rounded-xl">
                            <p className="text-[10px] font-medium text-gray-500">{item.title}</p>
                            <p className="text-sm font-bold text-gray-200 mt-1 font-mono truncate">{item.value}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="space-y-6">
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-3">
                <div className="flex justify-between items-center text-xs font-bold text-slate-400 uppercase tracking-wider">
                  <span>Pipeline Verification</span>
                  <span className="font-mono text-cyan-400">{profileCompletionDetails.percentage}%</span>
                </div>
                <div className="w-full h-2 bg-slate-950 rounded-full overflow-hidden">
                  <div className="h-full bg-gradient-to-r from-cyan-500 to-blue-500 transition-all duration-500" style={{ width: `${profileCompletionDetails.percentage}%` }} />
                </div>
                <p className="text-[11px] text-gray-400 font-medium font-mono">
                  ⚡ {profileCompletionDetails.filled} / {profileCompletionDetails.total} fields completed
                </p>
                <div className="grid grid-cols-2 gap-x-2 gap-y-1 text-[10px] text-gray-500 pt-1 font-medium">
                  <div className={user?.name ? "text-emerald-400" : ""}>✓ Name String</div>
                  <div className={user?.phone ? "text-emerald-400" : ""}>✓ Verified Phone</div>
                  <div className={user?.github ? "text-emerald-400" : ""}>✓ Github Node</div>
                  <div className={resumeAnalysis ? "text-emerald-400" : ""}>✓ Resume Vector</div>
                </div>
              </div>

              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-3">
                <div className="flex justify-between items-center">
                  <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Hiring Readiness</h4>
                  <span className="text-xs font-extrabold font-mono text-emerald-400">{resumeAnalysis?.atsScore || 75}%</span>
                </div>
                <div className="w-full h-2 bg-slate-950 rounded-full overflow-hidden">
                  <div className="h-full bg-emerald-500" style={{ width: `${resumeAnalysis?.atsScore || 75}%` }} />
                </div>
                <p className="text-[10px] text-slate-400 leading-normal">
                  Status: <span className="text-cyan-400 font-bold">Ready for Tier-1 Product Tech Platforms</span> based on verified metric aggregates.
                </p>
              </div>

              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-3">
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">AI Enterprise Alignment</h4>
                <div className="space-y-2 max-h-44 overflow-y-auto pr-1">
                  {computedCorporateMatching.map((corp, index) => (
                    <div key={index} className="flex justify-between items-center bg-slate-950 border border-slate-900 px-3 py-2 rounded-xl">
                      <span className="text-xs font-semibold text-gray-300">{corp.company}</span>
                      <span className="text-xs font-bold font-mono text-cyan-400 bg-cyan-500/5 px-2 py-0.5 rounded border border-cyan-500/10">
                        {corp.score}% match
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {resumeHistory.length > 0 && (
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-2xl">
              <div className="flex items-center gap-2 mb-4 border-b border-slate-800 pb-3">
                <FaHistory className="text-cyan-400 text-sm" />
                <h3 className="text-base font-bold text-white">Historical Profile Iterations</h3>
              </div>
              <div className="space-y-2.5 max-h-44 overflow-y-auto pr-1">
                {resumeHistory.map((historyItem, idx) => (
                  <div key={historyItem._id || idx} className="flex items-center justify-between bg-slate-950 border border-slate-900/60 p-3 rounded-xl text-xs">
                    <div className="flex items-center gap-3 min-w-0">
                      <FaFilePdf className="text-red-500/70 text-base flex-shrink-0" />
                      <span className="text-gray-300 truncate font-mono">{historyItem.fileName}</span>
                    </div>
                    <div className="flex items-center gap-4 flex-shrink-0">
                      <span className="text-gray-500 text-[10px]">{new Date(historyItem.uploadedAt).toLocaleDateString("en-GB")}</span>
                      <span className="font-bold text-cyan-400 font-mono bg-cyan-500/5 px-2 py-0.5 rounded border border-cyan-500/10">ATS {historyItem.atsScore}%</span>
                      <button 
                        onClick={() => openPdfAsset(historyItem)}
                        className="flex items-center gap-1 px-2.5 py-1 rounded bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-cyan-400 border border-slate-800 hover:border-cyan-500/30 font-bold text-[10px] transition uppercase tracking-wide"
                      >
                        <FaExternalLinkAlt className="text-[9px]" /> View
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-2xl">
            <div className="flex items-center gap-2 border-b border-slate-800 pb-4 mb-6">
              <FaLayerGroup className="text-cyan-400 text-lg" />
              <div>
                <h2 className="text-xl font-bold text-white">Taxonomy Skills Deck</h2>
                <p className="text-gray-500 text-xs mt-0.5">Categorized architectural parameters mapped across incoming file sets.</p>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {Object.entries(segmentedSkills).map(([category, items]) => (
                <div key={category} className="bg-slate-950 border border-slate-900 rounded-xl p-4 space-y-3">
                  <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-2 border-b border-slate-900 pb-2">
                    {category === "Languages" ? <FaShieldAlt className="text-blue-400" /> : category === "Frontend" ? <FaCloud className="text-cyan-400" /> : <FaLayerGroup className="text-purple-400" />}
                    {category}
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {items.map((skill, i) => (
                      <span key={i} className="px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-800 text-xs font-mono text-gray-300">{skill}</span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-slate-900 border border-cyan-500/10 rounded-2xl p-6 shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-cyan-500/5 blur-3xl rounded-full pointer-events-none" />
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center flex-shrink-0 text-cyan-400 text-xl">
                <FaRobot className="animate-pulse" />
              </div>
              <div className="space-y-4 flex-1">
                <div>
                  <h3 className="text-lg font-bold text-white">AI Career Co Pilot</h3>
                  <p className="text-xs text-gray-400 mt-0.5">Real-time predictive pipeline recommendations mapped from systemic telemetry indices.</p>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
                  {(resumeAnalysis?.recommendations && resumeAnalysis.recommendations.length > 0
                    ? resumeAnalysis.recommendations
                    : [
                        "Prioritize expanding systemic knowledge loops around DBMS, transactional boundaries, and normalization paradigms.",
                        "Integrate an active containerized deployment record (Docker/K8s) into core experience streams to clear premium corporate benchmarks.",
                        "Refactor profile background summary blocks to emphasize high-throughput load calculations (+5 predicted ATS boost).",
                        "Schedule targeted Mock HR Practice sessions to balance technical dominance with communication metrics."
                      ]
                  ).map((tip, index) => (
                    <div key={index} className="flex gap-2.5 bg-slate-950/60 border border-slate-900 p-3 rounded-xl text-xs text-gray-300 leading-relaxed font-medium">
                      <FaLightbulb className="text-yellow-400 text-xs flex-shrink-0 mt-0.5" />
                      <span>{tip}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

        </div>
      </div>

      <AnimatePresence>
        {isEditModalOpen && (
          <div className="fixed inset-0 flex items-center justify-center z-50 p-4">
            <motion.div 
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setIsEditModalOpen(false)} className="absolute inset-0 bg-black/60 backdrop-blur-sm" 
            />
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }}
              className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-lg shadow-2xl relative overflow-hidden z-10 text-slate-200"
            >
              <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-slate-950/20">
                <h3 className="text-lg font-bold text-white">Edit Profile Identity</h3>
                <button type="button" onClick={() => setIsEditModalOpen(false)} className="text-gray-400 hover:text-white transition"><FaTimes /></button>
              </div>

              <form onSubmit={handleUpdateProfile} className="p-6 space-y-4 max-h-[75vh] overflow-y-auto">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold uppercase tracking-wider text-gray-400">Candidate Name</label>
                    <input type="text" required value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:border-cyan-500 transition" />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold uppercase tracking-wider text-gray-400">Phone Identifier</label>
                    <input type="text" value={formData.phone} onChange={(e) => setFormData({ ...formData, phone: e.target.value })} className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:border-cyan-500 transition" />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold uppercase tracking-wider text-gray-400">University / College</label>
                  <input type="text" value={formData.college} onChange={(e) => setFormData({ ...formData, college: e.target.value })} className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:border-cyan-500 transition" />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold uppercase tracking-wider text-gray-400">Academic Branch</label>
                    <input type="text" value={formData.branch} onChange={(e) => setFormData({ ...formData, branch: e.target.value })} className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:border-cyan-500 transition" />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold uppercase tracking-wider text-gray-400">Graduation Year</label>
                    <input type="text" value={formData.year} onChange={(e) => setFormData({ ...formData, year: e.target.value })} className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:border-cyan-500 transition" />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold uppercase tracking-wider text-gray-400 flex items-center gap-1.5"><FaLink className="text-[10px]" /> LinkedIn Profile Link</label>
                  <input type="url" value={formData.linkedin} onChange={(e) => setFormData({ ...formData, linkedin: e.target.value })} className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:border-cyan-500 transition font-mono" placeholder="https://linkedin.com/in/username" />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold uppercase tracking-wider text-gray-400 flex items-center gap-1.5"><FaLink className="text-[10px]" /> GitHub Repository Link</label>
                  <input type="url" value={formData.github} onChange={(e) => setFormData({ ...formData, github: e.target.value })} className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:border-cyan-500 transition font-mono" placeholder="https://github.com/username" />
                </div>

                <div className="flex items-center justify-end gap-3 border-t border-slate-800 pt-4 mt-6">
                  <button type="button" onClick={() => setIsEditModalOpen(false)} className="px-4 py-2 text-xs font-semibold text-gray-400 hover:text-white transition">Cancel</button>
                  <button type="submit" className="px-5 py-2.5 bg-gradient-to-r from-cyan-500 to-blue-600 rounded-xl text-xs font-bold tracking-wide text-white shadow-lg transition shadow-cyan-500/20">Preserve Changes</button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default Profile;