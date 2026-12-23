import { useState, useRef, useEffect } from "react";
import { FaPaperPlane } from "react-icons/fa";
import { motion } from "framer-motion";

function InputBox({ sendMessage, disabled = false, restore = null }) {
  const [text, setText] = useState("");
  const [isSending, setIsSending] = useState(false);

  const textareaRef = useRef(null);

  // A send failed: put the answer back so the user can retry without retyping
  useEffect(() => {
    if (restore?.text) setText((current) => current || restore.text);
  }, [restore]);

  // Auto resize textarea
  useEffect(() => {
    if (!textareaRef.current) return;

    textareaRef.current.style.height = "auto";
    textareaRef.current.style.height = `${textareaRef.current.scrollHeight}px`;
  }, [text]);

  const handleChange = (e) => {
    const value = e.target.value;

    const words = value
      .trim()
      .split(/\s+/)
      .filter(Boolean);

    if (words.length > 1000) return;

    setText(value);
  };

  const handleSend = () => {
    if (!text.trim() || disabled || isSending) return;

    setIsSending(true);
    sendMessage(text.trim());
    setText("");

    requestAnimationFrame(() => {
      if (textareaRef.current) {
        textareaRef.current.style.height = "50px";
        textareaRef.current.focus();
      }
    });

    setTimeout(() => {
      setIsSending(false);
    }, 300);
  };

  const currentWordCount = text.trim() ? text.trim().split(/\s+/).filter(Boolean).length : 0;

  return (
    <div className="rounded-2xl border border-slate-700/70 bg-slate-950/40 p-3">
      <div className="flex items-end gap-3">
        {/* Text Area */}
        <div className="flex-1">
          <textarea
            ref={textareaRef}
            rows={1}
            value={text}
            disabled={disabled || isSending}
            onChange={handleChange}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                handleSend();
              }
            }}
            placeholder={
              disabled
                ? "Please wait..."
                : "Type your answer..."
            }
            className="
              w-full
              resize-none
              overflow-hidden
              bg-transparent
              outline-none
              text-white
              leading-7
              min-h-[50px]
              max-h-48
              placeholder:text-gray-500
              disabled:opacity-50
              disabled:cursor-not-allowed
            "
          />

          <div className="flex justify-between items-center mt-2">
            <span className="text-xs text-gray-500">
              Press <span className="text-cyan-400">Enter</span> to send •{" "}
              <span className="text-cyan-400">Shift + Enter</span> for newline
            </span>

            <span
              className={`text-xs ${
                currentWordCount > 800 ? "text-yellow-400" : "text-gray-500"
              }`}
            >
              {currentWordCount}/1000 words
            </span>
          </div>
        </div>

        {/* Send Button */}
        <motion.button
          whileTap={
            !disabled && text.trim() && !isSending ? { scale: 0.92 } : {}
          }
          whileHover={
            !disabled && text.trim() && !isSending ? { scale: 1.05 } : {}
          }
          onClick={handleSend}
          disabled={!text.trim() || disabled || isSending}
          className={`
            h-11
            w-11
            rounded-xl
            flex
            items-center
            justify-center
            transition-all

            ${
              text.trim() && !disabled && !isSending
                ? "bg-gradient-to-r from-cyan-500 to-sky-400 shadow-lg shadow-cyan-500/30"
                : "bg-slate-800 border border-slate-700 opacity-50 cursor-not-allowed"
            }
          `}
        >
          {isSending ? (
            <div className="w-4 h-4 rounded-full border-2 border-white border-t-transparent animate-spin" />
          ) : (
            <FaPaperPlane className="text-white text-sm" />
          )}
        </motion.button>
      </div>
    </div>
  );
}

export default InputBox;