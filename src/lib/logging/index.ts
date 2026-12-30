import { LogLevel, LogTransport } from "./log.types";
import { Logger } from "./logger";
import { ConsoleTransport } from "./transports/console.transport";
import { SentryTransport } from "./transports/sentry.transport";

const isProd = process.env.NODE_ENV === "production";

const transportNames = (process.env.NEXT_PUBLIC_LOG_TRANSPORTS || "console,sentry")
  .split(",")
  .map((s) => s.trim())
  .filter(Boolean);

function createTransports(): LogTransport[] {
  const transports: LogTransport[] = [];
  for (const name of transportNames) {
    switch (name) {
      case "console":
        transports.push(new ConsoleTransport(isProd ? "json" : "pretty"));
        break;
      case "sentry":
        // No-op until Sentry is initialised (src/lib/sentry.ts, only when a DSN is set).
        transports.push(new SentryTransport());
        break;
      default:
        console.warn(`[logger] unknown transport "${name}" in NEXT_PUBLIC_LOG_TRANSPORTS, ignoring`);
    }
  }
  return transports;
}

export const logger = new Logger({
  level: (process.env.NEXT_PUBLIC_LOG_LEVEL as LogLevel) || (isProd ? "info" : "debug"),
  env: process.env.NEXT_PUBLIC_SENTRY_ENVIRONMENT || process.env.NODE_ENV || "development",
  release: process.env.NEXT_PUBLIC_SENTRY_RELEASE,
  transports: createTransports(),
});

export { Logger, wasCaptured } from "./logger";
export type { LogEntry, LogLevel, LogTransport, LogUser } from "./log.types";
