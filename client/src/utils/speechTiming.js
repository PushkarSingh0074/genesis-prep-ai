// Collects timing while the user speaks, so the server can measure pace and pauses.
// VoiceRecorder fills it, ChatWindow takes it when the answer is sent.
let current = null;
const PAUSE_MS = 1500;

export const startTiming = () => { current = { first: 0, last: 0, pauses: [] }; };

// Call on every speech-recognition result event. A long gap between events = a pause.
export const markSpeech = () => {
  if (!current) return;
  const now = Date.now();
  if (!current.first) current.first = now;
  else if (now - current.last >= PAUSE_MS) current.pauses.push(now - current.last);
  current.last = now;
};

export const takeTiming = () => {
  const t = current;
  current = null;
  return t?.first ? { speakingMs: t.last - t.first, pauses: t.pauses } : null;
};

export const speechLine = (s) =>
  s
    ? [
        s.wpm ? `${s.wpm} words/min` : null,
        `${s.fillerCount} filler word${s.fillerCount === 1 ? "" : "s"}`,
        `${s.pauseCount} pause${s.pauseCount === 1 ? "" : "s"} over 1.5s`,
      ].filter(Boolean).join(" · ")
    : "";
