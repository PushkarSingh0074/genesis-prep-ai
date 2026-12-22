import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { FaRobot, FaCheckCircle, FaCog, FaVolumeUp, FaTachometerAlt, FaArrowsAltV, FaRedo } from "react-icons/fa";
import axios from "axios";
import toast from "react-hot-toast";

import MessageBubble from "./MessageBubble";
import InputBox from "./InputBox";

function ChatWindow({
  interview,
  mode = "voice",
  voiceMessage,
  setVoiceMessage,
  onQuestionChange,
  setIsAnalyzing,
  duration,
  onComplete,
}) {
  const navigate = useNavigate();

  const questions = interview?.questions || [];
  const interviewId = interview?._id;

  const [currentQuestion, setCurrentQuestion] = useState(0);
  
  // Handled initial setup safely
  const [messages, setMessages] = useState([
    {
      sender: "AI",
      text: questions[0]?.question || "Preparing interview...",
    },
  ]);

  const [aiState, setAiState] = useState("ready");
  const [showSettings, setShowSettings] = useState(false);
  const [voices, setVoices] = useState([]);

  // Persistent Speech Configuration States
  const [selectedVoiceName, setSelectedVoiceName] = useState(() => localStorage.getItem("speech_voice") || "");
  const [speechVolume, setSpeechVolume] = useState(() => parseFloat(localStorage.getItem("speech_volume") ?? "1.0"));
  const [speechRate, setSpeechRate] = useState(() => parseFloat(localStorage.getItem("speech_rate") ?? "1.0"));
  const [speechPitch, setSpeechPitch] = useState(() => parseFloat(localStorage.getItem("speech_pitch") ?? "1.0"));

  const isSendingRef = useRef(false);
  const messagesEndRef = useRef(null);
  const lastVoiceMessage = useRef("");
  const initialQuestionSpoken = useRef(false);
  
  // Refs for settings toggling behavior
  const settingsRef = useRef(null);
  const settingsButtonRef = useRef(null);

  const progress = questions.length > 0 ? Math.min(((currentQuestion + 1) / questions.length) * 100, 100) : 0;

  // Sync state parameters with persistent storage
  useEffect(() => { localStorage.setItem("speech_volume", speechVolume); }, [speechVolume]);
  useEffect(() => { localStorage.setItem("speech_rate", speechRate); }, [speechRate]);
  useEffect(() => { localStorage.setItem("speech_pitch", speechPitch); }, [speechPitch]);
  useEffect(() => { localStorage.setItem("speech_voice", selectedVoiceName); }, [selectedVoiceName]);

  // Load and subscribe safely to dynamic SpeechSynthesis engines
  useEffect(() => {
    const loadVoices = () => {
      const availableVoices = window.speechSynthesis.getVoices();
      setVoices(availableVoices);
      
      if (!localStorage.getItem("speech_voice") && availableVoices.length > 0) {
        const defaultChoice = availableVoices.find(v => v.lang.startsWith("en") && v.name.includes("Google")) || 
                              availableVoices.find(v => v.lang.startsWith("en")) || 
                              availableVoices[0];
        setSelectedVoiceName(defaultChoice?.name || "");
      }
    };

    loadVoices();
    window.speechSynthesis.onvoiceschanged = loadVoices;

    return () => {
      window.speechSynthesis.cancel();
      window.speechSynthesis.onvoiceschanged = null;
    };
  }, []);

  // Close settings drawer when clicking outside the panel or toggle engine elements
  useEffect(() => {
    function handleClickOutside(e) {
      if (
        settingsRef.current && 
        !settingsRef.current.contains(e.target) &&
        settingsButtonRef.current &&
        !settingsButtonRef.current.contains(e.target)
      ) {
        setShowSettings(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Populate real text question if backend questions arrive delayed after first mount
  useEffect(() => {
    if (questions.length > 0 && messages.length === 1 && messages[0].text === "Preparing interview...") {
      setMessages([
        {
          sender: "AI",
          text: questions[0].question,
        },
      ]);
    }
  }, [questions]);

  // Native Speech Engine Wrap with explicit scheduler delay gate frames
  const speak = (text) => {
    if (!text) {
      setAiState("ready");
      if (setIsAnalyzing) setIsAnalyzing(false);
      isSendingRef.current = false;
      return;
    }

    if (window.speechSynthesis.speaking) {
      window.speechSynthesis.cancel();
    }

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "en-US";
    utterance.rate = speechRate;
    utterance.pitch = speechPitch;
    utterance.volume = speechVolume;

    const availableVoices = window.speechSynthesis.getVoices();
    const chosenVoice = availableVoices.find(v => v.name === selectedVoiceName);
    if (chosenVoice) {
      utterance.voice = chosenVoice;
    }

    // Chrome sometimes never fires onend (long text, tab switch) which would lock the input forever:
    // fall back to an estimated speaking time.
    let finished = false;
    let fallback;
    const finish = () => {
      if (finished) return;
      finished = true;
      clearTimeout(fallback);
      setAiState("ready");
      if (setIsAnalyzing) setIsAnalyzing(false);
      isSendingRef.current = false;
    };
    fallback = setTimeout(finish, 3000 + (text.length * 90) / (speechRate || 1));

    utterance.onstart = () => setAiState("speaking");
    utterance.onend = finish;
    utterance.onerror = (err) => {
      console.error("SpeechSynthesis Track Error:", err);
      finish();
    };

    // Bulletproof engine un-freeze sequencing for cross-browser reliability
    window.speechSynthesis.cancel();
    setTimeout(() => {
      window.speechSynthesis.resume();
      window.speechSynthesis.speak(utterance);
    }, 250);
  };

  // Replay Question functionality with safety guard clause
  const replayQuestion = () => {
    const questionText = questions[currentQuestion]?.question;
    if (!questionText || aiState === "speaking") return;
    speak(questionText);
  };

  // Run immediate initialization gate with full component frame paint clearance
  useEffect(() => {
    if (mode !== "voice" || questions.length === 0 || initialQuestionSpoken.current) {
      return;
    }

    initialQuestionSpoken.current = true;
    setAiState("speaking");
    
    requestAnimationFrame(() => {
      setTimeout(() => {
        speak(questions[0]?.question || "");
      }, 300);
    });
  }, [mode, questions]);

  const askNextQuestion = (index) => {
    lastVoiceMessage.current = "";
    setAiState("thinking");
    if (setIsAnalyzing) setIsAnalyzing(true);

    const questionText = questions[index]?.question || "";
    
    setMessages((prev) => [...prev, { sender: "AI", text: questionText }]);

    if (mode === "voice") {
      requestAnimationFrame(() => {
        speak(questionText);
      });
    } else {
      setAiState("ready");
      if (setIsAnalyzing) setIsAnalyzing(false);
      isSendingRef.current = false; 
    }
  };

  const sendMessage = async (text) => {
    if (!text.trim() || aiState !== "ready" || isSendingRef.current) return;

    isSendingRef.current = true;
    setMessages((prev) => [...prev, { sender: "You", text }]);
    setAiState("thinking");
    if (setIsAnalyzing) setIsAnalyzing(true);

    try {
      const token = localStorage.getItem("token");
      const response = await axios.post(
        `${import.meta.env.VITE_API_URL}/api/interview/answer`,
        { interviewId, questionIndex: currentQuestion, answer: text, duration },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      const result = response.data.result;
      setMessages((prev) => [
        ...prev,
        {
          sender: "AI",
          text: `Feedback\n\n⭐ Score: ${result.score}/100\n\n${result.feedback}`,
        },
      ]);

      if (currentQuestion < questions.length - 1) {
        const nextIndex = currentQuestion + 1;
        setCurrentQuestion(nextIndex);
        onQuestionChange?.(nextIndex + 1);
        askNextQuestion(nextIndex);
      } else {
        window.speechSynthesis.cancel();
        if (setVoiceMessage) setVoiceMessage("");
        setAiState("ready");
        if (setIsAnalyzing) setIsAnalyzing(false);
        isSendingRef.current = false;

        onComplete?.();
        navigate("/results", { state: { interviewId } });
      }
    } catch (err) {
      console.error(err);
      if (err.response?.status === 401) {
        window.speechSynthesis.cancel();
        localStorage.removeItem("token");
        navigate("/login");
        return;
      }
      toast.error(err.response?.data?.message || "Unable to evaluate answer. Please try again.");
      setAiState("ready");
      if (setIsAnalyzing) setIsAnalyzing(false);
      isSendingRef.current = false; 
    }
  };

  useEffect(() => {
    if (mode !== "voice" || !voiceMessage?.trim() || voiceMessage === lastVoiceMessage.current || aiState !== "ready" || isSendingRef.current) return;

    lastVoiceMessage.current = voiceMessage;
    if (setVoiceMessage) setVoiceMessage("");
    sendMessage(voiceMessage);
  }, [voiceMessage, aiState, mode, setVoiceMessage]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, aiState]);

  return (
    <div className="flex flex-col h-full rounded-2xl border border-slate-800 bg-slate-900 overflow-hidden min-h-0 relative">
      
      {/* Header Container Area */}
      <div className="border-b border-slate-800 px-6 py-4 flex-shrink-0 bg-slate-900 z-10">
        <div className="flex justify-between items-center">
          <div className="flex items-center gap-4">
            <div className={`w-11 h-11 rounded-full flex items-center justify-center bg-gradient-to-r from-cyan-500 to-blue-600 ${aiState === "speaking" ? "animate-pulse" : ""}`}>
              <FaRobot className="text-white text-base" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-bold text-white">AI Interviewer</h2>
                
                {/* Replay Question Button */}
                <button
                  onClick={replayQuestion}
                  disabled={aiState === "speaking"}
                  className={`p-1.5 rounded-lg transition-all text-sm ${
                    aiState === "speaking"
                      ? "opacity-30 cursor-not-allowed text-gray-500"
                      : "text-gray-400 hover:text-cyan-400"
                  }`}
                  title="Replay Question"
                >
                  <FaRedo />
                </button>

                {/* Settings Toggle Button */}
                <button 
                  ref={settingsButtonRef}
                  onClick={() => setShowSettings(!showSettings)} 
                  className={`text-gray-400 hover:text-cyan-400 p-1.5 transition-colors text-sm ${showSettings ? 'text-cyan-400 rotate-45' : ''}`}
                  title="Voice Settings"
                >
                  <FaCog />
                </button>
              </div>
              <p className="text-xs text-gray-400">
                {mode === "voice" ? "Voice Interview Session" : "Text Interview Session"}
              </p>
            </div>
          </div>

          <div className="text-right">
            <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-medium ${aiState === "thinking" ? "bg-yellow-500/20 text-yellow-300" : aiState === "speaking" ? "bg-cyan-500/20 text-cyan-300" : "bg-emerald-500/20 text-emerald-400"}`}>
              <FaCheckCircle />
              {aiState === "thinking" ? "Analyzing..." : aiState === "speaking" ? "Speaking..." : "Ready"}
            </div>
            <p className="text-gray-400 text-[11px] mt-1">
              Question {currentQuestion + 1} of {questions.length}
            </p>
          </div>
        </div>

        {/* Upgrade 1: Premium Expandable Voice Settings Drawer Panel */}
        {showSettings && (
          <div 
            ref={settingsRef}
            className="mt-4 p-6 border border-slate-700 rounded-2xl bg-slate-800/95 text-sm text-gray-200 shadow-2xl w-[500px] max-w-full space-y-5 animate-fadeIn"
          >
            <div className="flex items-center justify-between border-b border-slate-700 pb-2.5">
              <span className="font-semibold text-cyan-400 flex items-center gap-2 text-sm"><FaCog /> Voice Engine Panel</span>
              <button 
                onClick={() => speak("Hello. This is the current AI voice.")}
                className="inline-flex items-center gap-2 bg-cyan-600 hover:bg-cyan-500 text-white font-semibold px-3 py-1.5 rounded-lg text-xs transition-colors shadow"
              >
                <FaVolumeUp className="text-[11px]" /> Test Voice
              </button>
            </div>
            
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-400 block">Select Speech Synthesis Voice Engine</label>
              <select 
                value={selectedVoiceName} 
                onChange={(e) => setSelectedVoiceName(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-xs text-white focus:outline-none focus:border-cyan-500"
              >
                {voices.map((v, i) => (
                  <option key={i} value={v.name}>{v.name} ({v.lang})</option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5 pt-1">
              <div className="space-y-2">
                <span className="text-sm text-gray-400 flex items-center gap-1.5"><FaVolumeUp /> Volume ({Math.round(speechVolume * 100)}%)</span>
                <input type="range" min="0" max="1" step="0.1" value={speechVolume} onChange={(e) => setSpeechVolume(parseFloat(e.target.value))} className="w-full h-2 accent-cyan-500 bg-slate-900 rounded-lg appearance-none cursor-pointer" />
              </div>
              <div className="space-y-2">
                <span className="text-sm text-gray-400 flex items-center gap-1.5"><FaTachometerAlt /> Speed ({speechRate}x)</span>
                <input type="range" min="0.5" max="2" step="0.1" value={speechRate} onChange={(e) => setSpeechRate(parseFloat(e.target.value))} className="w-full h-2 accent-cyan-500 bg-slate-900 rounded-lg appearance-none cursor-pointer" />
              </div>
              <div className="space-y-2">
                <span className="text-sm text-gray-400 flex items-center gap-1.5"><FaArrowsAltV /> Pitch ({speechPitch})</span>
                <input type="range" min="0.5" max="2" step="0.1" value={speechPitch} onChange={(e) => setSpeechPitch(parseFloat(e.target.value))} className="w-full h-2 accent-cyan-500 bg-slate-900 rounded-lg appearance-none cursor-pointer" />
              </div>
            </div>
          </div>
        )}

        {/* Progress Tracker */}
        <div className="mt-4">
          <div className="flex justify-between text-[11px] text-gray-400 mb-1">
            <span>Interview Progress</span>
            <span>{Math.round(progress)}%</span>
          </div>
          <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
            <div className="h-full rounded-full bg-gradient-to-r from-cyan-500 to-blue-600 transition-all duration-700" style={{ width: `${progress}%` }} />
          </div>
        </div>
      </div>

      {/* Messages Stream Segment */}
      <div className="flex-1 overflow-y-auto px-6 py-4 min-h-0">
        {messages.map((msg, index) => (
          <MessageBubble key={index} sender={msg.sender} text={msg.text} />
        ))}

        {aiState === "thinking" && (
          <div className="flex items-start gap-4 mb-6">
            <div className="w-10 h-10 rounded-full bg-gradient-to-r from-cyan-500 to-blue-600 flex items-center justify-center shadow-lg">
              <FaRobot className="text-white text-xs" />
            </div>
            <div className="bg-slate-800 border border-slate-700 rounded-2xl px-5 py-3 min-w-[220px]">
              <div className="flex gap-1.5 mb-2">
                <div className="w-2 h-2 rounded-full bg-cyan-400 animate-bounce" />
                <div className="w-2 h-2 rounded-full bg-cyan-400 animate-bounce" style={{ animationDelay: ".15s" }} />
                <div className="w-2 h-2 rounded-full bg-cyan-400 animate-bounce" style={{ animationDelay: ".30s" }} />
              </div>
              <p className="text-gray-300 text-sm">Evaluating your answer...</p>
            </div>
          </div>
        )}

        {aiState === "speaking" && (
          <div className="flex items-start gap-4 mb-6">
            <div className="w-10 h-10 rounded-full bg-gradient-to-r from-cyan-500 to-blue-600 flex items-center justify-center shadow-lg animate-pulse">
              <FaRobot className="text-white text-xs" />
            </div>
            <div className="bg-slate-800 border border-slate-700 rounded-2xl px-5 py-3">
              <div className="flex items-end gap-1 h-6">
                {[...Array(12)].map((_, index) => (
                  <div
                    key={index}
                    className="w-1 rounded-full bg-cyan-400 animate-pulse"
                    style={{
                      height: `${8 + (index % 4) * 4}px`,
                      animationDelay: `${index * 0.08}s`,
                    }}
                  />
                ))}
              </div>
              <p className="text-cyan-300 text-xs mt-2">AI is speaking...</p>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input / Control Footer Panel */}
      <div className="border-t border-slate-800 bg-slate-900 flex-shrink-0">
        {mode === "voice" && (
          <div className="px-6 pt-3">
            <div className="flex items-center gap-3">
              <div className="flex-1 h-px bg-slate-800" />
              <span className="text-[10px] uppercase tracking-[0.25em] text-gray-500">OR</span>
              <div className="flex-1 h-px bg-slate-800" />
            </div>
            <div className="text-center mt-2">
              <p className="text-xs text-gray-400">
                You can type your answer below anytime.
              </p>
            </div>
          </div>
        )}

        <div className="p-4">
          <InputBox sendMessage={sendMessage} disabled={aiState !== "ready" || isSendingRef.current} />
        </div>

        <div className="border-t border-slate-800 px-5 py-2.5 flex justify-between items-center text-[11px]">
          <div className="flex items-center gap-2">
            <div className={`w-2 h-2 rounded-full ${aiState === "ready" ? "bg-emerald-400" : aiState === "thinking" ? "bg-yellow-400" : "bg-cyan-400"}`} />
            <span className="text-gray-400">
              {aiState === "ready" ? "Waiting for your response" : aiState === "thinking" ? "Evaluating your answer" : "AI is speaking"}
            </span>
          </div>
          <span className="text-gray-500">
            {messages.filter((m) => m.sender === "You").length} Responses Submitted
          </span>
        </div>
      </div>

    </div>
  );
}

export default ChatWindow;