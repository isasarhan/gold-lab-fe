import { LogEntry, LogTransport, SerializedError } from "../log.types";

const formatError = (error: SerializedError, indent = ""): string => {
  const head = `${indent}${error.name}: ${error.message}${error.status ? ` (status ${error.status})` : ""}`;
  const stack = error.stack ? `\n${indent}${error.stack.split("\n").slice(1).join(`\n${indent}`)}` : "";
  const cause = error.cause ? `\n${indent}Caused by: ${formatError(error.cause, indent + "  ").trimStart()}` : "";
  return head + stack + cause;
};

/** Browser: devtools console with the entry attached. Server: one line (JSON in production). */
export class ConsoleTransport implements LogTransport {
  readonly name = "console";

  constructor(private readonly format: "pretty" | "json" = "pretty") {}

  log(entry: LogEntry) {
    const method = entry.level === "debug" ? "debug" : entry.level;

    if (entry.context.runtime === "browser") {
      const details = { ...entry.extra, ...(entry.error && { error: entry.error }), context: entry.context };
      console[method](`[${entry.level}] ${entry.message}`, details);
      return;
    }

    if (this.format === "json") {
      console[method](JSON.stringify(entry));
      return;
    }

    const { context } = entry;
    const tags = [context.requestId && `req=${context.requestId.slice(0, 8)}`, context.module && `[${context.module}]`]
      .filter(Boolean)
      .join(" ");
    let line = `${entry.level.toUpperCase().padEnd(5)} ${tags ? `${tags} ` : ""}${entry.message}`;
    if (entry.extra && Object.keys(entry.extra).length) line += ` ${JSON.stringify(entry.extra)}`;
    if (entry.error) line += `\n${formatError(entry.error, "  ")}`;
    console[method](line);
  }
}
