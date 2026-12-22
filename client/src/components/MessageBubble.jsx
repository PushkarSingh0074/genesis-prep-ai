import { useState } from "react";
import { motion } from "framer-motion";
import {
  FaUser,
  FaRobot,
  FaCheckDouble,
  FaCopy,
  FaCheck,
} from "react-icons/fa";

function MessageBubble({
  sender,
  text,
}) {

  const isUser = sender === "You";

  // Stable timestamp (doesn't change on re-render)
  const [time] = useState(() =>
    new Date().toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    })
  );

  const [copied, setCopied] = useState(false);

  const copyMessage = async () => {

    try {

      await navigator.clipboard.writeText(text);

      setCopied(true);

      setTimeout(() => {

        setCopied(false);

      }, 1800);

    } catch (err) {

      console.error("Copy failed", err);

    }

  };
    return (

    <motion.div
      initial={{
        opacity: 0,
        x: isUser ? 25 : -25,
        scale: 0.96,
      }}
      animate={{
        opacity: 1,
        x: 0,
        scale: 1,
      }}
      transition={{
        duration: 0.35,
      }}
      className={`flex mb-6 ${
        isUser ? "justify-end" : "justify-start"
      }`}
    >

      {/* AI Avatar */}

      {!isUser && (

        <motion.div
          initial={{ scale: 0.9 }}
          animate={{
            scale: [1, 1.05, 1],
          }}
          transition={{
            duration: 2,
            repeat: Infinity,
          }}
          className="
            w-11
            h-11
            rounded-full
            bg-gradient-to-r
            from-cyan-500
            to-sky-400
            flex
            items-center
            justify-center
            mr-3
            shadow-lg
            shadow-cyan-500/30
            flex-shrink-0
          "
        >
          <FaRobot className="text-white text-sm" />
        </motion.div>

      )}

      {/* Bubble */}

      <motion.div
        whileHover={{
          y: -2,
        }}
        className={`
          relative
          group
          max-w-[78%]
          rounded-2xl
          px-5
          py-4
          transition-all
          duration-300

          ${
            isUser
              ? "bg-gradient-to-r from-blue-600 to-cyan-600 text-white rounded-br-md shadow-lg shadow-blue-500/20"
              : "bg-slate-800/70 border border-slate-700/70 text-white rounded-bl-md hover:border-cyan-500/40"
          }
        `}
      >

        {/* Header */}

        <div className="flex justify-between items-center mb-2">

          <span
            className={`font-semibold text-sm ${
              isUser
                ? "text-cyan-100"
                : "text-cyan-400"
            }`}
          >
            {sender}
          </span>

          <div className="flex items-center gap-3">

            <span className="text-[11px] text-gray-400">
              {time}
            </span>

            {/* Copy Button (AI only) */}

            {!isUser && (

              <button
                onClick={copyMessage}
                className="
                  opacity-0
                  group-hover:opacity-100
                  transition
                  text-gray-400
                  hover:text-cyan-400
                "
              >

                {copied ? (
                  <FaCheck className="text-emerald-400 text-xs" />
                ) : (
                  <FaCopy className="text-xs" />
                )}

              </button>

            )}

          </div>

        </div>

        {/* Message */}

        <p
          className="
            text-sm
            leading-7
            whitespace-pre-wrap
            break-words
          "
        >
          {text}
        </p>

        {/* Footer */}

        {isUser && (

          <div className="flex justify-end items-center mt-3">

            <FaCheckDouble
              className="
                text-cyan-200
                text-xs
              "
            />

          </div>

        )}

      </motion.div>

      {/* User Avatar */}

      {isUser && (

        <motion.div
          whileHover={{
            scale: 1.08,
          }}
          className="
            w-11
            h-11
            rounded-full
            bg-gradient-to-r
            from-cyan-500
            to-sky-400
            flex
            items-center
            justify-center
            ml-3
            shadow-lg
            shadow-cyan-500/30
            flex-shrink-0
          "
        >

          <FaUser className="text-white text-sm" />

        </motion.div>

      )}

    </motion.div>

  );

}

export default MessageBubble;