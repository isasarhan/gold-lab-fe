import type { Instrumentation } from "next";

export async function register() {
  if (process.env.NEXT_RUNTIME === "nodejs" || process.env.NEXT_RUNTIME === "edge") {
    const { initSentry } = await import("@/lib/sentry");
    initSentry();
  }
}

// Errors thrown while rendering server components, route handlers, server actions and the proxy.
// Logged (and sent to Sentry via the logger's transport) once; errors the API client already
// reported are not sent again.
export const onRequestError: Instrumentation.onRequestError = async (error, request, context) => {
  const { logger } = await import("@/lib/logging");
  logger.error("Server request error", error, {
    method: request.method,
    path: request.path,
    routePath: context.routePath,
    routeType: context.routeType,
    renderSource: context.renderSource,
  });
};
