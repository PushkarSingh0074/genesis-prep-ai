import mongoose from "mongoose";

// One counter per user, per kind of AI call, per UTC day. Backs the daily cap.
const usageSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  kind: { type: String, required: true },
  day: { type: String, required: true }, // YYYY-MM-DD (UTC)
  count: { type: Number, default: 0 },
  expiresAt: { type: Date, required: true, index: { expires: 0 } }, // TTL: Mongo deletes old counters
});
usageSchema.index({ user: 1, kind: 1, day: 1 }, { unique: true });

export default mongoose.model("Usage", usageSchema);
