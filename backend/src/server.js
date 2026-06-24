/**
 * NexMart Backend — Server Entry Point
 */

require("dotenv").config();
const app = require("./app");
const { testConnection } = require("./config/db");

const PORT = parseInt(process.env.PORT) || 5000;

async function start() {
  // 1. Test MySQL connection
  await testConnection();

  // 2. Check ML service (non-fatal — server starts regardless)
  try {
    const axios  = require("axios");
    const mlUrl  = process.env.ML_SERVICE_URL || "http://localhost:5001";
    const health = await axios.get(`${mlUrl}/health`, { timeout: 3000 });
    if (health.data?.status === "online") {
      console.log(`✅ ML service connected at ${mlUrl}`);
    }
  } catch (_) {
    console.warn("⚠️  ML service not available — recommendations will return empty");
    console.warn("   Start it: cd recommender && python app.py");
  }

  // 3. Start server
  const server = app.listen(PORT, "0.0.0.0", () => {
    console.log("\n╔══════════════════════════════════════╗");
    console.log(`║  🚀 NexMart Backend API              ║`);
    console.log(`║  URL: http://localhost:${PORT}           ║`);
    console.log(`║  Health: /api/v1/health              ║`);
    console.log("╚══════════════════════════════════════╝\n");
  });

  // Graceful shutdown
  ["SIGTERM","SIGINT"].forEach((sig) => {
    process.on(sig, () => {
      console.log(`\n${sig} — shutting down...`);
      server.close(() => process.exit(0));
      setTimeout(() => process.exit(1), 10000);
    });
  });

  process.on("unhandledRejection", (reason) => {
    console.error("Unhandled rejection:", reason);
  });
}

start().catch((err) => {
  console.error("❌ Failed to start:", err.message);
  console.error("\nCommon fixes:");
  console.error("  1. Check DB_PASSWORD in backend/.env");
  console.error("  2. Make sure MySQL is running");
  console.error("  3. Run: cd backend && npm run db:init");
  process.exit(1);
});
