import "dotenv/config";
import app from "./app";

import { connectDB } from "./config/db.config";
import { appConfig } from "./config/app.config";

/* =========================
Start Server
========================= */

const startServer = async () => {
  try {
    await connectDB();

    app.listen(appConfig.PORT, () => {
      console.log(`\n🚀 Server running on port ${appConfig.PORT}`);
      console.log(`📌 Environment: ${appConfig.NODE_ENV}`);
      console.log(`🔗 API URL: http://localhost:${appConfig.PORT}/api/v1`);
      console.log(`💚 Health: http://localhost:${appConfig.PORT}/health\n`);
    });
  } catch (error) {
    console.error("❌ Failed to start server:", error);
    process.exit(1);
  }
};

startServer();

/* =========================
Graceful Shutdown
========================= */

process.on("SIGINT", () => {
  console.log("🛑 Server shutting down...");
  process.exit(0);
});
