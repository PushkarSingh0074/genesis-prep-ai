import { useEffect, useState } from "react";
import { motion } from "framer-motion";

// In-app replacement for window.confirm: `await confirmAction("Sure?")` -> true / false
let open = null;

export const confirmAction = (message, confirmLabel = "Confirm") =>
  new Promise((resolve) => {
    if (open) open({ message, confirmLabel, resolve });
    else resolve(window.confirm(message)); // host not mounted yet: fall back to the native dialog
  });

export function ConfirmHost() {
  const [req, setReq] = useState(null);

  useEffect(() => {
    open = setReq;
    return () => { open = null; };
  }, []);

  const done = (value) => { req?.resolve(value); setReq(null); };

  useEffect(() => {
    if (!req) return;
    const onKey = (e) => e.key === "Escape" && done(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  if (!req) return null;

  return (
    <div className="fixed inset-0 z-[1000] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm" onClick={() => done(false)}>
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 8 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.18 }}
        onClick={(e) => e.stopPropagation()}
        role="alertdialog"
        className="w-full max-w-sm rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-2xl"
      >
        <p className="text-slate-200">{req.message}</p>
        <div className="mt-6 flex justify-end gap-3">
          <button onClick={() => done(false)} className="rounded-xl px-4 py-2 text-sm text-slate-400 transition hover:bg-slate-800 hover:text-white">
            Cancel
          </button>
          <button onClick={() => done(true)} autoFocus className="rounded-xl bg-red-500 px-4 py-2 text-sm font-semibold text-white transition hover:bg-red-400">
            {req.confirmLabel}
          </button>
        </div>
      </motion.div>
    </div>
  );
}
