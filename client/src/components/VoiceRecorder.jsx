import { useState, useEffect, useRef } from "react";
import {
  FaMicrophone,
  FaStop,
  FaVolumeUp,
  FaPaperPlane,
} from "react-icons/fa";
import { motion } from "framer-motion";
import toast from "react-hot-toast";
import { startTiming, markSpeech } from "../utils/speechTiming";

function VoiceRecorder({
  onTranscript,
  isAnalyzing = false,
}) {
  const [transcript, setTranscript] = useState("");
  const [isListening, setIsListening] = useState(false);
  const [seconds, setSeconds] = useState(0);

  const recognitionRef = useRef(null);

  useEffect(() => {
    let timer;

    if (isListening) {
      timer = setInterval(() => {
        setSeconds((prev) => prev + 1);
      }, 1000);
    } else {
      setSeconds(0);
    }

    return () => clearInterval(timer);
  }, [isListening]);

  useEffect(() => {
    return () => {
      recognitionRef.current?.stop();
    };
  }, []);

  const formatTime = () => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;

    return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  };

  const startListening = () => {
    if (isAnalyzing) return;

    // If already recording, stop it manually
    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
      return;
    }

    const SpeechRecognition =
      window.SpeechRecognition ||
      window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      toast.error("Voice input needs Chrome or Edge. You can type your answer below instead.");
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognitionRef.current = recognition;

      recognition.lang = "en-US";
      recognition.continuous = true; 
      recognition.interimResults = true;

      setTranscript("");
      startTiming();
      setIsListening(true);

      // Iterates over new speech phrases starting from event.resultIndex
      recognition.onresult = (event) => {
        markSpeech();
        let text = "";
        
        for (let i = event.resultIndex; i < event.results.length; i++) {
          if (event.results[i].isFinal) {
            text += event.results[i][0].transcript + " ";
          }
        }
        
        if (text) {
          setTranscript((prev) => `${prev} ${text}`.trim().replace(/\s+/g, " "));
        }
      };

      recognition.onerror = (err) => {
        if (err.error === "not-allowed" || err.error === "service-not-allowed") {
          toast.error("Microphone is blocked. Allow it in your browser's address bar, or type your answer below.");
        } else if (err.error === "no-speech") {
          toast("Didn't hear anything. Tap the mic and try again.");
        } else if (err.error !== "aborted") {
          toast.error("Voice input stopped. Tap the mic to try again.");
        }
        setIsListening(false);
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognition.start();
    } catch (err) {
      console.error(err);
      setIsListening(false);
    }
  };

  const sendAnswer = () => {
    if (!transcript.trim() || isAnalyzing) return;

    // Stop the microphone immediately if still active upon clicking send
    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
    }

    // Fire the message up to ChatWindow ONLY when the button is explicitly pushed
    onTranscript?.(transcript.trim());

    // Flush local state buffers cleanly
    setTranscript("");
  };

  return (
    <div className="glass rounded-2xl p-5">
      {/* Header */}
      <div className="flex justify-between items-center mb-5">
        <h2 className="text-white font-semibold">Your answer</h2>
        <span
          className={`px-3 py-1 rounded-full text-xs font-semibold ${
            isListening
              ? "bg-red-500/20 text-red-400"
              : isAnalyzing
              ? "bg-yellow-500/20 text-yellow-300"
              : "bg-emerald-500/20 text-emerald-400"
          }`}
        >
          {isListening ? "Listening" : isAnalyzing ? "Analyzing" : "Ready"}
        </span>
      </div>

      {/* Microphone Wrapper Layout */}
      <div className="flex flex-col items-center">
        <motion.button
          whileHover={{ scale: isAnalyzing ? 1 : 1.05 }}
          whileTap={{ scale: isAnalyzing ? 1 : 0.92 }}
          animate={isListening ? { scale: [1, 1.04, 1] } : {}}
          transition={{ repeat: isListening ? Infinity : 0, duration: 1.2 }}
          onClick={startListening}
          disabled={isAnalyzing}
          className={`
            w-20 h-20 rounded-full flex items-center justify-center shadow-xl transition-all
            ${
              isListening
                ? "bg-red-500 shadow-red-500/40 hover:bg-red-600"
                : isAnalyzing
                ? "bg-slate-700 cursor-not-allowed opacity-60"
                : "bg-gradient-to-r from-cyan-500 to-sky-400 shadow-cyan-500/30"
            }
          `}
        >
          {isListening ? (
            <FaStop className="text-white text-2xl" />
          ) : (
            <FaMicrophone className="text-white text-2xl" />
          )}
        </motion.button>

        <div className="flex items-center gap-2 mt-5">
          <FaVolumeUp className="text-cyan-400" />
          <span className="text-white font-medium">
            {isListening
              ? "Listening... tap the square when you finish"
              : isAnalyzing
              ? "AI is analyzing..."
              : "Tap the mic, then speak"}
          </span>
        </div>

        <span className="mt-2 rounded-full bg-slate-900 px-4 py-1 text-cyan-400 text-sm font-mono">
          {formatTime()}
        </span>

        {/* Realtime Waveform Visualization */}
        {isListening && (
          <div className="flex items-end gap-1 mt-6 h-12">
            {[...Array(12)].map((_, index) => (
              <motion.div
                key={index}
                animate={{ height: [12, 40, 18, 35, 14, 12] }}
                transition={{ repeat: Infinity, duration: 0.8, delay: index * 0.05 }}
                className="w-1 rounded-full bg-cyan-400"
              />
            ))}
          </div>
        )}
      </div>

      {/* Dynamic Transcript Live view Frame */}
      <div className="mt-6 rounded-xl border border-slate-800 bg-slate-900 p-4">
        <div className="flex justify-between items-center mb-3">
          <p className="text-gray-400 text-xs uppercase tracking-wide">What we heard</p>
          <span className="text-xs text-cyan-400 font-medium">
            {transcript ? `${transcript.split(/\s+/).filter(Boolean).length} words` : "0 words"}
          </span>
        </div>

        <textarea
          value={transcript}
          onChange={(e) => setTranscript(e.target.value)}
          disabled={isAnalyzing}
          placeholder="Your spoken answer appears here. You can also type or edit it."
          className="w-full min-h-[90px] resize-none bg-transparent outline-none text-white text-sm leading-7 placeholder:text-gray-500 disabled:opacity-60"
        />
      </div>

      {/* Control Action Buttons */}
      <div className="grid grid-cols-2 gap-3 mt-4">
        <button
          onClick={() => setTranscript("")}
          disabled={!transcript.trim() || isAnalyzing}
          className={`
            rounded-xl py-3 font-medium transition
            ${
              transcript.trim() && !isAnalyzing
                ? "bg-slate-800 hover:bg-slate-700 text-white"
                : "bg-slate-900 text-gray-600 cursor-not-allowed"
            }
          `}
        >
          Clear
        </button>

        <button
          onClick={sendAnswer}
          disabled={!transcript.trim() || isAnalyzing}
          className={`
            rounded-xl py-3 flex items-center justify-center gap-2 whitespace-nowrap text-sm font-semibold transition
            ${
              transcript.trim() && !isAnalyzing
                ? "bg-gradient-to-r from-cyan-500 to-sky-400 text-white hover:opacity-90 shadow-lg shadow-cyan-500/30"
                : "bg-slate-800 text-gray-500 cursor-not-allowed"
            }
          `}
        >
          <FaPaperPlane />
          Send Answer
        </button>
      </div>

      {/* AI Processing Overlay Frame */}
      {isAnalyzing && (
        <div className="mt-4 rounded-xl border border-yellow-500/20 bg-yellow-500/10 p-3 animate-pulse">
          <p className="text-center text-sm text-yellow-300 font-medium">
            AI is analyzing your answer... Please wait.
          </p>
        </div>
      )}
    </div>
  );
}

export default VoiceRecorder;