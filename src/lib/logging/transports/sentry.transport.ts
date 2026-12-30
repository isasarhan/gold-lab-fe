import * as Sentry from "@sentry/nextjs";
import { LogEntry, LogLevel, LogTransport, LogUser } from "../log.types";

const BREADCRUMB_LEVEL: Record<LogLevel, Sentry.SeverityLevel> = {
  debug: "debug",
  info: "info",
  warn: "warning",
  error: "error",
};

/**
 * Sends reportable errors to Sentry (tagged with request id, module, route and user) and keeps
 * info/warn logs as breadcrumbs. Does nothing until Sentry is initialised (no DSN → no-op).
 */
export class SentryTransport implements LogTransport {
  readonly name = "sentry";
  readonly minLevel: LogLevel = "info";

  log(entry: LogEntry) {
    if (!Sentry.getClient()) return;
    // The error itself becomes the event; no need to repeat it as a breadcrumb.
    if (entry.error && entry.level === "error") return;
    Sentry.addBreadcrumb({
      category: entry.context.module ?? "log",
      level: BREADCRUMB_LEVEL[entry.level],
      message: entry.message,
      data: entry.extra,
    });
  }

  captureException(error: unknown, entry: LogEntry) {
    if (!Sentry.getClient()) return;
    const { context, extra } = entry;
    Sentry.withScope((scope) => {
      const requestId = context.requestId ?? (extra?.requestId as string | undefined);
      if (requestId) scope.setTag("requestId", requestId);
      if (context.module) scope.setTag("module", context.module);
      if (context.route) scope.setTag("route", context.route);
      if (context.userId) scope.setUser({ id: context.userId, role: context.userRole });
      scope.setContext("log", { message: entry.message, ...extra });
      Sentry.captureException(error);
    });
  }

  setUser(user: LogUser | null) {
    if (!Sentry.getClient()) return;
    Sentry.setUser(user ? { id: user.id, role: user.role } : null);
  }

  async flush(timeoutMs?: number) {
    if (Sentry.getClient()) await Sentry.flush(timeoutMs);
  }
}
