import pino from "pino";
import { env } from "@/config/env.js";

export const logger = pino({
  level: env.LOG_LEVEL,
  // In development: pretty-print for humans
  // In production: raw JSON for log aggregators (Datadog, CloudWatch, etc.)
  transport:
    env.NODE_ENV === "development"
      ? {
          target: "pino-pretty",
          options: {
            colorize: true,
            translateTime: "HH:MM:ss",
            ignore: "pid,hostname",
          },
        }
      : undefined,
  // Always include these fields on every log line
  base: {
    env: env.NODE_ENV,
    service: "memory-api",
  },
});

// Create child loggers for specific subsystems
// Child loggers inherit parent config but add their own context
export function createLogger(context: string) {
  return logger.child({ context });
}
