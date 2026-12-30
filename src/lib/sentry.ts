import * as Sentry from "@sentry/nextjs";
import { redact } from "./logging/redact";

const STRIP_HEADERS = ["authorization", "cookie", "set-cookie"];
const isProd = process.env.NODE_ENV === "production";

function scrubEvent<T extends Sentry.ErrorEvent>(event: T): T {
  if (event.request) {
    if (event.request.headers) {
      for (const key of Object.keys(event.request.headers)) {
        if (STRIP_HEADERS.includes(key.toLowerCase())) delete event.request.headers[key];
      }
    }
    delete event.request.cookies;
    if (event.request.data) event.request.data = redact(event.request.data);
  }
  if (event.extra) event.extra = redact(event.extra);
  return event;
}

/** Same options for the browser, Node and edge runtimes. No DSN → Sentry stays off. */
export function initSentry() {
  const dsn = process.env.NEXT_PUBLIC_SENTRY_DSN;
  if (!dsn) return;

  Sentry.init({
    dsn,
    environment: process.env.NEXT_PUBLIC_SENTRY_ENVIRONMENT || process.env.NODE_ENV,
    release: process.env.NEXT_PUBLIC_SENTRY_RELEASE,
    tracesSampleRate: isProd ? 0.1 : 1.0,
    // Send trace headers to our API so FE and API events join the same trace.
    tracePropagationTargets: process.env.NEXT_PUBLIC_API ? [process.env.NEXT_PUBLIC_API] : [],
    // User = id + role only (set by SentryTransport); no auto-collected IPs, cookies or bodies.
    dataCollection: {
      userInfo: false,
      cookies: false,
      httpHeaders: { request: { deny: STRIP_HEADERS }, response: false },
      httpBodies: [],
    },
    beforeSend: scrubEvent,
  });
}
