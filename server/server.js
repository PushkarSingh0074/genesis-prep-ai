import "dotenv/config";
import connectDB, { startKeepAlive } from "./config/db.js";
import app from "./app.js";

connectDB();
startKeepAlive();

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`✅ Server running on http://localhost:${PORT}`);
});
