import { rateLimit } from "express-rate-limit";
import Usage from "../models/Usage.js";

// [per minute, per day] for each AI-backed endpoint. Override with LIMIT_<NAME>_MIN / LIMIT_<NAME>_DAY.
const DEFAULTS = { create: [5, 20], answer: [12, 200], resume: [3, 10] };
const cap = (name, i) => Number(process.env[`LIMIT_${name.toUpperCase()}_${i ? "DAY" : "MIN"}`]) || DEFAULTS[name][i];

// Use after authMiddleware. Per-minute limit is in memory (one server instance);
// the daily cap lives in MongoDB so it survives restarts.
// A request that ends in an error (>= 400) gives its daily slot back, so failed Gemini calls don't eat quota.
export const limit = (name) => [
  rateLimit({
    windowMs: 60 * 1000,
    limit: () => cap(name, 0),
    keyGenerator: (req) => `${name}:${req.user._id}`,
    standardHeaders: true,
    legacyHeaders: false,
    message: { success: false, message: "You're going too fast. Wait a minute and try again." },
  }),
  async (req, res, next) => {
    try {
      const key = { user: req.user._id, kind: name, day: new Date().toISOString().slice(0, 10) };
      const used = await Usage.findOneAndUpdate(
        key,
        { $inc: { count: 1 }, $setOnInsert: { expiresAt: new Date(Date.now() + 3 * 864e5) } },
        { upsert: true, returnDocument: "after" }
      );
      res.on("finish", () => {
        if (res.statusCode >= 400) Usage.updateOne(key, { $inc: { count: -1 } }).catch(() => {});
      });
      if (used.count > cap(name, 1)) {
        return res.status(429).json({ success: false, message: "Daily limit reached for this action. Try again tomorrow." });
      }
      next();
    } catch (err) {
      next(err);
    }
  },
];
