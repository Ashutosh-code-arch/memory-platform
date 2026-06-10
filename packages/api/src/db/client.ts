import pg from "pg";
import { env } from "@/config/env.js";
import { createLogger } from "@/lib/logger.js";

const log = createLogger("DatabaseClient");

pg.types.setTypeParser(pg.types.builtins.INT8, (val) => parseInt(val, 10));
pg.types.setTypeParser(pg.types.builtins.NUMERIC, (val) => parseFloat(val));

export const pool = new pg.Pool({
  connectionString: env.DATABASE_URL,
  min: env.DATABASE_POOL_MIN,
  max: env.DATABASE_POOL_MAX,
  idleTimeoutMillis: 30_000,
  connectionTimeoutMillis: 5_000,
  options: "--statement-timeout=30000",
  ssl: env.NODE_ENV === "production" ? { rejectUnauthorized: true } : false,
});

pool.on("connect", () => log.debug("New database connection established"));
pool.on("error", (err) => log.error({ err }, "Unexpected database pool error"));

export async function connectDatabase(): Promise<void> {
  const client = await pool.connect();
  try {
    await client.query("SELECT 1");
    log.info("Database connection verified");
  } finally {
    client.release();
  }
}

export async function disconnectDatabase(): Promise<void> {
  await pool.end();
  log.info("Database pool closed");
}
