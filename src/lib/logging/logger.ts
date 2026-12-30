import { LOG_LEVEL_WEIGHT, LogContext, LogEntry, LogLevel, LogTransport, LogUser } from "./log.types";
import { redact } from "./redact";
import { isReportable, serializeError } from "./serialize-error";

export interface LoggerOptions {
  level: LogLevel;
  env: string;
  release?: string;
  transports: LogTransport[];
}

interface LoggerState {
  options: LoggerOptions;
  failedTransports: Set<string>;
  // Only kept in the browser: on the server one module instance serves every request.
  user: LogUser | null;
}

const CAPTURED = Symbol.for("gold-lab.logger.captured");

const detectRuntime = (): LogContext["runtime"] => {
  if (typeof window !== "undefined") return "browser";
  return process.env.NEXT_RUNTIME === "edge" ? "edge" : "node";
};

/** Browser + server logger. App code calls this; providers live behind it as transports. */
export class Logger {
  private readonly state: LoggerState;

  constructor(options: LoggerOptions | LoggerState, private readonly bound: Partial<LogContext> = {}) {
    this.state = "failedTransports" in options ? options : { options, failedTransports: new Set(), user: null };
  }

  child(context: Partial<LogContext>): Logger {
    return new Logger(this.state, { ...this.bound, ...context });
  }

  debug(message: string, extra?: Record<string, unknown>) {
    this.emit("debug", message, undefined, extra);
  }

  info(message: string, extra?: Record<string, unknown>) {
    this.emit("info", message, undefined, extra);
  }

  warn(message: string, extra?: Record<string, unknown>) {
    this.emit("warn", message, undefined, extra);
  }

  error(message: string, error?: unknown, extra?: Record<string, unknown>) {
    this.emit("error", message, error, extra);
  }

  setUser(user: LogUser | null) {
    if (typeof window !== "undefined") this.state.user = user;
    for (const transport of this.state.options.transports) {
      this.safely(transport, () => transport.setUser?.(user));
    }
  }

  async flush(timeoutMs = 2000) {
    await Promise.all(this.state.options.transports.map((t) => t.flush?.(timeoutMs).catch(() => undefined)));
  }

  private emit(level: LogLevel, message: string, error?: unknown, extra?: Record<string, unknown>) {
    const { options, user } = this.state;
    if (LOG_LEVEL_WEIGHT[level] < LOG_LEVEL_WEIGHT[options.level]) return;

    const entry: LogEntry = {
      level,
      message,
      timestamp: new Date().toISOString(),
      ...(error !== undefined && { error: serializeError(error) }),
      context: {
        env: options.env,
        release: options.release,
        runtime: detectRuntime(),
        ...(typeof window !== "undefined" && { route: window.location.pathname }),
        ...(user && { userId: user.id, userRole: user.role }),
        ...this.bound,
      },
      ...(extra && { extra: redact(extra) }),
    };

    // An error that bubbles up (e.g. an API error re-thrown into a render) is reported only once.
    const capture = level === "error" && error !== undefined && isReportable(error) && !wasCaptured(error);
    if (capture) markCaptured(error);

    for (const transport of options.transports) {
      if (transport.minLevel && LOG_LEVEL_WEIGHT[level] < LOG_LEVEL_WEIGHT[transport.minLevel]) continue;
      this.safely(transport, () => transport.log(entry));
      if (capture) this.safely(transport, () => transport.captureException?.(error, entry));
    }
  }

  /** A broken transport must never break the caller (or recurse into the logger). */
  private safely(transport: LogTransport, fn: () => void) {
    try {
      fn();
    } catch (e) {
      if (this.state.failedTransports.has(transport.name)) return;
      this.state.failedTransports.add(transport.name);
      console.error(`[logger] transport "${transport.name}" failed; further failures are silenced`, e);
    }
  }
}

export const wasCaptured = (error: unknown) =>
  typeof error === "object" && error !== null && (error as any)[CAPTURED] === true;

const markCaptured = (error: unknown) => {
  if (typeof error === "object" && error !== null && Object.isExtensible(error)) {
    Object.defineProperty(error, CAPTURED, { value: true, enumerable: false });
  }
};
