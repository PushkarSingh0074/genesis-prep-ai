import { motion } from "framer-motion";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { useEffect, useState } from "react";
import axios from "axios"; // Note: Ensure this matches your package import (usually "axios")

import {
  FaHome,
  FaRedo,
  FaDownload,
  FaCheckCircle,
  FaExclamationTriangle,
  FaChartLine,
  FaBrain,
  FaComments,
  FaLaptopCode,
  FaBullseye,
  FaFileAlt,
} from "react-icons/fa";

import { generatePDF } from "../utils/pdfGenerator";

import PageLoader from "../components/PageLoader";
function Results() {
  const navigate = useNavigate();
  const location = useLocation();
  const { id } = useParams();

  const [loading, setLoading] = useState(true);
  const [result, setResult] = useState(null);

  const interviewId = id || location.state?.interviewId;

  useEffect(() => {
    if (!interviewId) {
      setLoading(false);
    }
  }, [interviewId]);

  useEffect(() => {
    const fetchResult = async () => {
      try {
        const token = localStorage.getItem("token");

        const res = await axios.get(
          `${import.meta.env.VITE_API_URL}/api/results/${interviewId}`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        setResult(res.data.interview);
      } catch (err) {
        console.error("Exception resolved parsing individual snapshot:", err.message);
      } finally {
        setLoading(false);
      }
    };

    if (interviewId) {
      fetchResult();
    }
  }, [interviewId]);

  useEffect(() => {
    if (result && location.state?.autoDownload) {
      const downloadTimer = setTimeout(() => {
        generatePDF();
      }, 600); 
      return () => clearTimeout(downloadTimer);
    }
  }, [result, location.state]);

  if (!interviewId) {
    return (
      <div className="h-screen flex flex-col justify-center items-center bg-slate-950 text-white p-6 text-center">
        <FaExclamationTriangle className="text-yellow-500 text-5xl mb-4" />
        <h2 className="text-2xl font-bold">No Interview Session Selected</h2>
        <p className="text-gray-400 mt-2 max-w-sm">
          Please access your portfolio dashboard loops or session logs to parse specific analytical reports.
        </p>
        <button
          onClick={() => navigate("/dashboard")} 
          className="mt-6 px-5 py-2.5 rounded-xl bg-slate-900 border border-slate-800 hover:border-cyan-500 text-white transition text-sm font-medium"
        >
          Return to Dashboard
        </button>
      </div>
    );
  }

  if (loading) return <PageLoader shell={false} />;

  const score = result?.overallScore ?? 0;

  const technical = result?.categories?.technical ?? result?.technical ?? score;
  const communication = result?.categories?.communication ?? result?.communication ?? score;
  const confidence = result?.categories?.confidence ?? result?.confidence ?? score;
  const problemSolving = result?.categories?.problemSolving ?? result?.problemSolving ?? score;

  const strengths = result?.strengths || [];
  const weaknesses = result?.improvements || [];
  const recommendations = result?.recommendations || []; 

  const cards = [
    {
      title: "Technical",
      value: technical,
      icon: FaLaptopCode,
      color: "cyan",
    },
    {
      title: "Communication",
      value: communication,
      icon: FaComments,
      color: "emerald",
    },
    {
      title: "Confidence",
      value: confidence,
      icon: FaBullseye,
      color: "yellow",
    },
    {
      title: "Problem Solving",
      value: problemSolving,
      icon: FaBrain,
      color: "purple",
    },
  ];

  return (
    <div className="min-h-screen bg-slate-950">
      <main 
        id="interview-report" 
        data-company={result?.company || "Session"}
        className="max-w-7xl mx-auto px-6 py-10"
      >
        
        {/* REPORT HEADER */}
        <div className="flex items-center justify-between mb-10 border-b border-slate-900 pb-6">
          <div>
            <h1 className="text-4xl font-bold text-white">
              Interview Report
            </h1>
            <p className="text-gray-400 mt-2">
              AI Interview Performance Analysis
            </p>
          </div>

          <button
            data-pdf-hide
            onClick={() => navigate("/dashboard")} 
            className="px-5 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-white transition font-medium text-sm"
          >
            Back to Dashboard
          </button>
        </div>

        {/* HERO AREA */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="grid grid-cols-1 lg:grid-cols-[340px_1fr] gap-8"
        >
          {/* SCORE CARD */}
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 sm:p-8 flex flex-col items-center">
            <div className="relative w-56 h-56">
              <svg className="absolute inset-0 -rotate-90" width="224" height="224">
                <circle
                  cx="112"
                  cy="112"
                  r="92"
                  stroke="#1e293b"
                  strokeWidth="14"
                  fill="none"
                />
                <motion.circle
                  cx="112"
                  cy="112"
                  r="92"
                  stroke="#06b6d4"
                  strokeWidth="14"
                  fill="none"
                  strokeLinecap="round"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: score / 100 }}
                  transition={{ duration: 2 }}
                />
              </svg>

              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <h1 className="text-6xl font-bold text-white">{score}</h1>
                <p className="text-cyan-400 font-medium mt-2 text-sm uppercase tracking-wider">Overall Score</p>
              </div>
            </div>

            <div className="mt-8 text-center">
              <h2 className="text-2xl font-bold text-white">
                {score >= 80 ? "Excellent Performance" : score >= 60 ? "Good Performance" : "Needs Practice"}
              </h2>
              <p className="text-gray-400 mt-3 leading-relaxed text-sm">
                Based on your target metrics, your interview responses demonstrated structured logic and actionable progress.
              </p>
            </div>
          </div>

          {/* SUMMARY SEGMENT */}
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 sm:p-8 flex flex-col justify-between">
            <div>
              <div className="flex justify-between items-start mb-8">
                <div className="flex items-center gap-3">
                  <FaChartLine className="text-cyan-400 text-2xl" />
                  <h2 className="text-3xl font-bold text-white">Interview Summary</h2>
                </div>
                
                {result?.resumeBased && (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-purple-500/10 text-purple-400 border border-purple-500/20 text-xs font-bold uppercase tracking-wider">
                    <FaFileAlt className="text-[10px]" /> Resume Tailored
                  </span>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="bg-slate-950 rounded-2xl p-5 border border-slate-900">
                  <p className="text-gray-500 text-xs uppercase tracking-wider">Company</p>
                  <h3 className="text-white text-xl font-semibold mt-2">
                    {result?.company || "N/A"}
                  </h3>
                </div>

                <div className="bg-slate-950 rounded-2xl p-5 border border-slate-900">
                  <p className="text-gray-500 text-xs uppercase tracking-wider">Track</p>
                  <h3 className="text-white text-xl font-semibold mt-2">
                    {result?.interviewType || "N/A"}
                  </h3>
                </div>

                <div className="bg-slate-950 rounded-2xl p-5 border border-slate-900">
                  <p className="text-gray-500 text-xs uppercase tracking-wider">Difficulty Setting</p>
                  <h3 className="text-white text-xl font-semibold mt-2">
                    {result?.difficulty || "N/A"}
                  </h3>
                </div>

                <div className="bg-slate-950 rounded-2xl p-5 border border-slate-900">
                  <p className="text-gray-500 text-xs uppercase tracking-wider">AI Hiring Verdict</p>
                  <h3 className="text-cyan-400 text-xl font-semibold mt-2">
                    {score >= 75 ? "Ready for Interviews" : "Practice Recommended"}
                  </h3>
                </div>
              </div>
            </div>
          </div>
        </motion.div>

        {/* PERFORMANCE CATEGORY MATRIX CARDS */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25 }}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mt-10"
        >
          {cards.map((card) => {
            const Icon = card.icon;

            return (
              <motion.div
                key={card.title}
                whileHover={{ y: -6, scale: 1.01 }}
                className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl"
              >
                <div className="flex justify-between items-center">
                  <div
                    className={`w-14 h-14 rounded-2xl flex items-center justify-center ${
                      card.color === "cyan"
                        ? "bg-cyan-500/20 text-cyan-400"
                        : card.color === "emerald"
                        ? "bg-emerald-500/20 text-emerald-400"
                        : card.color === "yellow"
                        ? "bg-yellow-500/20 text-yellow-400"
                        : "bg-purple-500/20 text-purple-400"
                    }`}
                  >
                    <Icon className="text-2xl" />
                  </div>
                  <h2 className="text-4xl font-bold font-mono text-white">{card.value}</h2>
                </div>

                <h3 className="text-white font-semibold text-lg mt-6">{card.title}</h3>

                <div className="mt-5">
                  <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${card.value}%` }}
                      transition={{ duration: 1.2 }}
                      className={`h-full rounded-full ${
                        card.color === "cyan"
                          ? "bg-cyan-400"
                          : card.color === "emerald"
                          ? "bg-emerald-400"
                          : card.color === "yellow"
                          ? "bg-yellow-400"
                          : "bg-purple-400"
                      }`}
                    />
                  </div>

                  <div className="flex justify-between mt-3 text-xs">
                    <span className="text-gray-500">Performance Index</span>
                    <span
                      className={`font-bold font-mono ${
                        card.color === "cyan"
                          ? "text-cyan-400"
                          : card.color === "emerald"
                          ? "text-emerald-400"
                          : card.color === "yellow"
                          ? "text-yellow-400"
                          : "text-purple-400"
                      }`}
                    >
                      {card.value}%
                    </span>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </motion.div>

        {/* MEASURED SPEECH (counted in code, separate from AI scores) */}
        {result?.speech && (
          <div className="glass rounded-3xl p-7 mt-10">
            <h2 className="text-xl font-bold text-white">How you spoke</h2>
            <p className="text-sm text-gray-400 mt-1 mb-5">
              Measured from your voice, not scored by the AI. Filler words only counts what the browser wrote down, which often leaves out "um" and "uh".
            </p>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[
                ["Pace", result.speech.avgWpm ? `${result.speech.avgWpm} words/min` : "Too short to tell"],
                ["Filler words", result.speech.fillerCount],
                ["Pauses over 1.5s", result.speech.pauseCount],
                ["Longest pause", `${result.speech.longestPauseSec}s`],
              ].map(([label, value]) => (
                <div key={label} className="rounded-2xl border border-slate-800/70 p-4">
                  <p className="text-xs uppercase tracking-wide text-gray-400">{label}</p>
                  <p className="text-xl font-semibold text-white mt-1">{value}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* EXTRACTED STRENGTHS & IMPROVEMENTS */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.35 }}
          className="grid grid-cols-1 lg:grid-cols-2 gap-8 mt-10"
        >
          {/* Strengths Card */}
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-7 shadow-xl">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-12 h-12 rounded-xl bg-emerald-500/20 flex items-center justify-center flex-shrink-0">
                <FaCheckCircle className="text-emerald-400 text-xl" />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-white">Strengths</h2>
                <p className="text-gray-500 text-xs mt-0.5">Identified strategic answer frameworks</p>
              </div>
            </div>

            <div className="space-y-4 max-h-[360px] overflow-y-auto pr-1">
              {strengths.length > 0 ? (
                 strengths.map((item, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, x: -15 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className="flex items-start gap-4 bg-slate-950 rounded-2xl p-4 border border-slate-900"
                  >
                    <FaCheckCircle className="text-emerald-400 mt-1 flex-shrink-0 text-sm" />
                    <p className="text-gray-300 text-sm leading-relaxed">{item}</p>
                  </motion.div>
                ))
              ) : (
                <p className="text-gray-500 text-sm p-4 text-center border border-dashed border-slate-800 rounded-2xl bg-slate-950/40">
                  No explicit dynamic strength metadata isolated yet.
                </p>
              )}
            </div>
          </div>

          {/* Weaknesses/Improvements Card */}
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-7 shadow-xl">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-12 h-12 rounded-xl bg-yellow-500/20 flex items-center justify-center flex-shrink-0">
                <FaExclamationTriangle className="text-yellow-400 text-xl" />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-white">Areas for Improvement</h2>
                <p className="text-gray-500 text-xs mt-0.5">Conceptual domains targeting revision</p>
              </div>
            </div>

            <div className="space-y-4 max-h-[360px] overflow-y-auto pr-1">
              {weaknesses.length > 0 ? (
                weaknesses.map((item, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, x: 15 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className="flex items-start gap-4 bg-slate-950 rounded-2xl p-4 border border-slate-900"
                  >
                    <FaExclamationTriangle className="text-yellow-400 mt-1 flex-shrink-0 text-sm" />
                    <p className="text-gray-300 text-sm leading-relaxed">{item}</p>
                  </motion.div>
                ))
              ) : (
                <p className="text-gray-500 text-sm p-4 text-center border border-dashed border-slate-800 rounded-2xl bg-slate-950/40">
                  Excellent execution! No architectural blind spots required mapping.
                </p>
              )}
            </div>
          </div>
        </motion.div>

        {/* ACTION PANEL */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.45 }}
          className="mt-10"
          data-pdf-hide
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <motion.button
              whileHover={{ scale: 1.02, y: -4 }}
              whileTap={{ scale: 0.98 }}
              onClick={generatePDF}
              className="rounded-3xl bg-gradient-to-r from-cyan-500 to-sky-400 p-6 text-white shadow-lg shadow-cyan-500/30 transition text-left focus:outline-none"
            >
              <FaDownload className="text-3xl mb-4" />
              <h3 className="font-bold text-lg">Download Report</h3>
              <p className="text-sm text-cyan-100 mt-2">Export your AI interview report as PDF.</p>
            </motion.button>

            <motion.button
              whileHover={{ scale: 1.02, y: -4 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => navigate("/interview-options")}
              className="rounded-3xl bg-slate-900 border border-slate-800 p-6 transition hover:border-cyan-500 text-left focus:outline-none"
            >
              <FaRedo className="text-3xl text-cyan-400 mb-4" />
              <h3 className="font-bold text-lg text-white">Retry Interview</h3>
              <p className="text-gray-500 mt-2 text-sm">Start another interview session track.</p>
            </motion.button>

            <motion.button
              whileHover={{ scale: 1.02, y: -4 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => navigate("/dashboard")} 
              className="rounded-3xl bg-slate-900 border border-slate-800 p-6 transition hover:border-emerald-500 text-left focus:outline-none"
            >
              <FaHome className="text-3xl text-emerald-400 mb-4" />
              <h3 className="font-bold text-lg text-white">Dashboard</h3>
              <p className="text-gray-500 mt-2 text-sm">Return to your profile dashboard loop.</p>
            </motion.button>

            <div className="rounded-3xl bg-slate-900 border border-slate-800 p-6 text-left shadow-xl select-none">
              <FaBrain className="text-3xl text-purple-400 mb-4" />
              <h3 className="font-bold text-lg text-white">AI Analysis</h3>
              <p className="text-gray-500 mt-2 text-sm">Gemini-powered algorithmic session analysis.</p>
            </div>
          </div>
        </motion.div>

        {/* RECENT ANALYTICS INSIGHTS LIST */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.55 }}
          className="grid grid-cols-1 lg:grid-cols-[1.3fr_.7fr] gap-8 mt-10"
        >
          {/* AI Recommendations */}
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 sm:p-8 shadow-xl">
            <div className="flex items-center gap-4 mb-8">
              <div className="w-14 h-14 rounded-2xl bg-cyan-500/20 flex items-center justify-center flex-shrink-0">
                <FaBrain className="text-cyan-400 text-2xl" />
              </div>
              <div>
                <h2 className="text-3xl font-bold text-white">
                  {result?.recommendations ? "AI Recommendations" : "Improvement Suggestions"}
                </h2>
                <p className="text-gray-500 mt-1 text-sm">
                  Personalized roadmap guidelines constructed from your loops.
                </p>
              </div>
            </div>

            <div className="space-y-4 max-h-[400px] overflow-y-auto pr-1">
              {recommendations.length > 0 ? (
                recommendations.map((tip, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className="bg-slate-950 border border-slate-800 rounded-2xl p-5 flex gap-4 items-start"
                  >
                    <div className="w-10 h-10 rounded-xl bg-cyan-500/10 flex items-center justify-center flex-shrink-0 border border-cyan-500/20 mt-0.5">
                      <FaBrain className="text-cyan-400 text-sm" />
                    </div>
                    <p className="text-gray-300 text-sm leading-relaxed">{tip}</p>
                  </motion.div>
                ))
              ) : (
                <p className="text-gray-500 text-sm p-4 text-center border border-dashed border-slate-800 rounded-2xl bg-slate-950/40">
                  {result?.recommendations 
                    ? "No specific analytical recommendations generated for this session track."
                    : "No operational suggestions generated. Keep up the clean execution!"}
                </p>
              )}
            </div>
          </div>

          {/* AI Final Snapshot Verdict */}
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 sm:p-8 shadow-xl flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-3 mb-6">
                <FaChartLine className="text-cyan-400 text-2xl" />
                <h2 className="text-2xl font-bold text-white">AI Verdict</h2>
              </div>

              <div className="space-y-6">
                <div className="bg-slate-950 rounded-2xl p-5 border border-slate-900">
                  <p className="text-gray-500 text-xs uppercase tracking-wider">Interview Readiness</p>
                  <h2 className="text-4xl font-bold font-mono text-cyan-400 mt-2">{score}%</h2>
                </div>

                <div className="bg-slate-950 rounded-2xl p-5 border border-slate-900">
                  <p className="text-gray-500 text-xs uppercase tracking-wider">Hiring Matrix Placement</p>
                  <h3 className={`${score >= 75 ? "text-emerald-400" : "text-yellow-400"} text-xl font-bold mt-2`}>
                    {score >= 85 ? "Strong Candidate" : score >= 70 ? "Good Candidate" : "Developing Candidate"}
                  </h3>
                </div>

                <div className="bg-slate-950 rounded-2xl p-5 border border-slate-900">
                  <p className="text-gray-400 text-sm leading-relaxed">
                    {score >= 75 
                      ? "Your answers reflect a high level of clarity and structural syntax logic. Keep up the high level of execution." 
                      : "Review your structured feedback breakdowns above and launch target refresher sets to reinforce conceptual paths."}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </motion.div>

        {/* TIMELINE & FOOTER COMPONENT LOGS */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mt-10">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 sm:p-8 shadow-xl">
            <h2 className="text-2xl font-bold text-white mb-8">Skill Breakdown</h2>
            {cards.map((skill) => (
              <div key={skill.title} className="mb-7">
                <div className="flex justify-between mb-3 text-sm">
                  <span className="text-gray-300 font-medium">{skill.title}</span>
                  <span className="text-cyan-400 font-bold font-mono">{skill.value}%</span>
                </div>

                <div className="w-full h-3 rounded-full bg-slate-800 overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    whileInView={{ width: `${skill.value}%` }}
                    transition={{ duration: 1}}
                    className="h-full rounded-full bg-gradient-to-r from-cyan-500 via-blue-500 to-purple-500"
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 sm:p-8 shadow-xl">
            <h2 className="text-2xl font-bold text-white mb-8">Interview Timeline</h2>
            <div className="space-y-8">
              {[
                "Interview Started",
                "Technical Questions",
                "Behavioral Questions",
                "AI Evaluation",
                "Final Report Generated",
              ].map((item, index) => (
                <div
                  key={item}
                  className="flex gap-5"
                >
                  <div className="flex flex-col items-center">
                    <div className="w-4 h-4 rounded-full bg-cyan-400" />
                    {index !== 4 && <div className="w-[2px] h-14 bg-slate-800 mt-2" />}
                  </div>
                  <div>
                    <h3 className="text-white font-semibold text-sm">{item}</h3>
                    <p className="text-gray-500 text-xs mt-1">Completed successfully.</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* BOTTOM BRAND FOOTER PANEL */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6 }}
          className="mt-12 mb-6"
        >
          <div className="bg-slate-900 border border-slate-800 rounded-3xl px-5 py-5 sm:px-8 sm:py-6 flex flex-wrap justify-between items-center gap-6 shadow-2xl">
            <div>
              <h2 className="text-white text-xl font-bold">Interview Completed Successfully 🎉</h2>
              <p className="text-gray-400 text-sm mt-2">
                Thank you for using Genesis Prep AI. Keep practicing, analyzing, and improving your interview performance.
              </p>
            </div>
            <div className="text-right">
              <p className="text-gray-500 text-xs uppercase tracking-wider">Powered by</p>
              <h2 className="text-cyan-400 text-2xl font-bold tracking-tight">Gemini AI</h2>
            </div>
          </div>
        </motion.div>
      </main>
    </div>
  );
}

export default Results;