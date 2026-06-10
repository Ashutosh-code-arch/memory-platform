import "dotenv/config";
import { env } from "@/config/env.js";
import { logger } from "@/lib/logger.js";
import { connectDatabase, disconnectDatabase } from "@/db/client.js";

async function main() {
  logger.info("Starting memory-api...");

  await connectDatabase();

  // HTTP server setup comes in the next session (controllers + routing)
  logger.info({ port: env.PORT }, "memory-api ready");
}

// Graceful shutdown — drain connections before exiting
async function shutdown(signal: string) {
  logger.info({ signal }, "Shutdown signal received");
  await disconnectDatabase();
  process.exit(0);
}

process.on("SIGTERM", () => shutdown("SIGTERM"));
process.on("SIGINT", () => shutdown("SIGINT"));

main().catch((err) => {
  logger.error({ err }, "Fatal startup error");
  process.exit(1);
});
