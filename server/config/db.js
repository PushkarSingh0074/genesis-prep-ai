import mongoose from "mongoose";

// Atlas free tier closes idle sockets and the first query after that is slow or fails.
// Keep the pool warm with a ping and retry instead of killing the server.
const PING_MS = 4 * 60 * 1000;

const connectDB = async (attempt = 1) => {
  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI, {
      serverSelectionTimeoutMS: 15000,
      heartbeatFrequencyMS: 30000,
      maxIdleTimeMS: 0,
      minPoolSize: 1,
    });
    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`MongoDB connection failed (attempt ${attempt}): ${error.message}`);
    setTimeout(() => connectDB(attempt + 1), Math.min(30000, 2000 * attempt));
  }
};

export const pingDB = async () => {
  if (mongoose.connection.readyState !== 1) return false;
  await mongoose.connection.db.admin().ping();
  return true;
};

export const startKeepAlive = () =>
  setInterval(() => pingDB().catch((e) => console.error("DB keep-alive failed:", e.message)), PING_MS).unref();

export default connectDB;
