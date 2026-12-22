// Speaking measurements worked out in code from the transcript and timing sent by the browser.
// Nothing here comes from the AI, and it is never mixed into the AI scores.

// Only words that are filler almost every time. "like" is left out: "I like Python" is not a filler.
// Note: Chrome's speech recognition often drops "um" and "uh" before we see the text,
// so this undercounts those and mostly catches the spoken-out fillers below.
const FILLERS = ["um", "uh", "uhm", "umm", "er", "erm", "hmm", "you know", "i mean", "basically", "actually", "literally", "sort of", "kind of"];
const PAUSE_MIN_MS = 1500; // a gap between speech results this long counts as a pause
const MIN_WORDS_FOR_WPM = 10;
const MIN_SECONDS_FOR_WPM = 5;

const num = (v, max) => (Number.isFinite(v) ? Math.min(Math.max(v, 0), max) : 0);

// timing = { speakingMs, pauses: [ms, ...] } from the browser. No timing (typed answer) -> null.
export const computeSpeechMetrics = (text, timing) => {
  if (!timing || typeof timing !== "object" || typeof text !== "string") return null;

  const lower = text.toLowerCase();
  const words = lower.match(/[a-z0-9'’-]+/g) ?? [];
  const durationSec = Math.round(num(timing.speakingMs, 30 * 60 * 1000) / 1000);

  const fillers = {};
  for (const f of FILLERS) {
    const hits = lower.match(new RegExp(`(?<![a-z'])${f}(?![a-z'])`, "g"))?.length ?? 0;
    if (hits) fillers[f] = hits;
  }

  const pauses = (Array.isArray(timing.pauses) ? timing.pauses.slice(0, 200) : [])
    .map((p) => num(p, 10 * 60 * 1000))
    .filter((p) => p >= PAUSE_MIN_MS);

  return {
    words: words.length,
    durationSec,
    wpm: durationSec >= MIN_SECONDS_FOR_WPM && words.length >= MIN_WORDS_FOR_WPM ? Math.round((words.length / durationSec) * 60) : null,
    fillerCount: Object.values(fillers).reduce((a, b) => a + b, 0),
    fillers,
    pauseCount: pauses.length,
    longestPauseSec: Math.round(Math.max(0, ...pauses) / 100) / 10,
    totalPauseSec: Math.round(pauses.reduce((a, b) => a + b, 0) / 100) / 10,
  };
};

// Whole-interview summary of the per-answer measurements (answers without timing are skipped).
export const summarizeSpeech = (list) => {
  const m = list.filter(Boolean);
  if (!m.length) return null;
  const wpms = m.map((x) => x.wpm).filter((x) => x !== null);
  return {
    answersMeasured: m.length,
    avgWpm: wpms.length ? Math.round(wpms.reduce((a, b) => a + b, 0) / wpms.length) : null,
    fillerCount: m.reduce((a, x) => a + x.fillerCount, 0),
    pauseCount: m.reduce((a, x) => a + x.pauseCount, 0),
    longestPauseSec: Math.max(...m.map((x) => x.longestPauseSec)),
  };
};
