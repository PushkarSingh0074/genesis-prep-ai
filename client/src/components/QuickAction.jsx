import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import toast from "react-hot-toast";
import {
  FaArrowRight,
  FaFileUpload,
  FaMicrophone,
} from "react-icons/fa";

function QuickAction({ text, className = "" }) {
  const navigate = useNavigate();
  const fileInputRef = useRef(null);

  const [resumeUploaded, setResumeUploaded] = useState(false);
  const [loading, setLoading] = useState(false);

  const interview = text === "Start Interview";

  useEffect(() => {
    const fetchProfile = async () => {
      if (interview) return;

      try {
        const token = localStorage.getItem("token");

        if (!token) return;

        const API =
          import.meta.env.VITE_API_URL || "http://localhost:5000";

        const { data } = await axios.get(`${API}/api/profile`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        setResumeUploaded(Boolean(data.user?.resume));
      } catch (error) {
        console.error(
          "QuickAction profile sync error:",
          error.message
        );
      }
    };

    fetchProfile();

    window.addEventListener("profileUpdated", fetchProfile);

    return () => {
      window.removeEventListener(
        "profileUpdated",
        fetchProfile
      );
    };
  }, [interview]);

  const uploadResume = async (file) => {
    try {
      setLoading(true);

      const token = localStorage.getItem("token");

      if (!token) {
        navigate("/login");
        return;
      }

      const API =
        import.meta.env.VITE_API_URL || "http://localhost:5000";

      const formData = new FormData();

      formData.append("resume", file);

      await axios.post(
        `${API}/api/profile/upload-resume`,
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setResumeUploaded(true);

      toast.success("Resume uploaded successfully!");

      window.dispatchEvent(new Event("profileUpdated"));
    } catch (error) {
      console.error("Resume upload error:", error.message);

      toast.error("Upload failed.");
    } finally {
      setLoading(false);

      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  const handleClick = (event) => {
    event.preventDefault();

    const token = localStorage.getItem("token");

    if (!token) {
      navigate("/login");
      return;
    }

    if (interview) {
      navigate("/ai-boot");
      return;
    }

    fileInputRef.current?.click();
  };

  const title = interview
    ? "Start Interview"
    : resumeUploaded
    ? "Replace Resume"
    : "Upload Resume";

  const description = interview
    ? "Practice with AI and improve your interview performance."
    : loading
    ? "Uploading your resume..."
    : resumeUploaded
    ? "Replace your resume with a newer version."
    : "Upload your resume for personalized AI analysis.";

  return (
    <>
      <Link
        to={interview ? "/ai-boot" : "#"}
        onClick={handleClick}
        className={`
          group
          relative
          flex
          h-full
          min-h-[190px]
          w-full
          min-w-0
          flex-col
          overflow-hidden
          rounded-3xl
          border
          border-slate-800
          bg-slate-900
          p-7
          transition-all
          duration-300
          hover:-translate-y-1
          hover:border-cyan-500/40
          hover:shadow-2xl
          hover:shadow-cyan-500/5
          ${className}
        `}
      >
        {/* Background Glow */}

        <div
          className={`
            absolute
            -right-16
            -top-16
            h-52
            w-52
            rounded-full
            blur-3xl
            transition-all
            duration-500
            group-hover:scale-125
            ${
              interview
                ? "bg-cyan-500/10"
                : "bg-purple-500/10"
            }
          `}
        />

        {/* Top Row */}

        <div className="relative z-10 flex items-start justify-between">
          <div
            className={`
              flex
              h-14
              w-14
              items-center
              justify-center
              rounded-2xl
              border
              ${
                interview
                  ? "border-cyan-500/20 bg-cyan-500/10"
                  : "border-purple-500/20 bg-purple-500/10"
              }
            `}
          >
            {interview ? (
              <FaMicrophone className="text-2xl text-cyan-300" />
            ) : (
              <FaFileUpload className="text-2xl text-purple-300" />
            )}
          </div>

          <div
            className={`
              flex
              h-10
              w-10
              items-center
              justify-center
              rounded-xl
              border
              border-slate-800
              bg-slate-950/50
              text-slate-500
              transition-all
              duration-300
              group-hover:translate-x-1
              ${
                interview
                  ? "group-hover:border-cyan-500/30 group-hover:text-cyan-400"
                  : "group-hover:border-purple-500/30 group-hover:text-purple-400"
              }
            `}
          >
            <FaArrowRight className="text-sm" />
          </div>
        </div>

        {/* Content */}

        <div className="relative z-10 mt-auto pt-8">
          <h3 className="text-xl font-semibold tracking-tight text-white">
            {title}
          </h3>

          <p className="mt-2 max-w-sm text-sm leading-relaxed text-slate-500">
            {description}
          </p>
        </div>

        {/* Bottom Accent */}

        <div
          className={`
            absolute
            bottom-0
            left-0
            h-[2px]
            w-0
            transition-all
            duration-500
            group-hover:w-full
            ${
              interview
                ? "bg-cyan-400"
                : "bg-purple-400"
            }
          `}
        />
      </Link>

      {!interview && (
        <input
          ref={fileInputRef}
          type="file"
          accept=".pdf"
          hidden
          onChange={(event) => {
            const file = event.target.files?.[0];

            if (file) {
              uploadResume(file);
            }
          }}
        />
      )}
    </>
  );
}

export default QuickAction;