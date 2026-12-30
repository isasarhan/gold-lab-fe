import type { AxiosInstance } from "axios";
import { ApiError } from "./api-error";
import { logger } from "./logging";

const apiLogger = logger.child({ module: "api" });

const newRequestId = () =>
  typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
    ? crypto.randomUUID()
    : `${Date.now().toString(16)}-${Math.random().toString(16).slice(2, 14)}`;

/**
 * Tags every request with an X-Request-Id (the API reuses it in its logs) and turns failures
 * into an ApiError that is logged exactly once here — callers just catch and show `e.message`.
 */
export function attachInterceptors(instance: AxiosInstance) {
  instance.interceptors.request.use((config) => {
    if (!config.headers["X-Request-Id"]) config.headers["X-Request-Id"] = newRequestId();
    return config;
  });

  instance.interceptors.response.use(undefined, (error) => {
    const apiError = ApiError.fromAxios(error);
    const extra = {
      method: apiError.method,
      path: apiError.path,
      status: apiError.status,
      requestId: apiError.requestId,
    };

    if (apiError.isClientError) {
      apiLogger.warn(`API ${apiError.status}: ${apiError.message}`, extra);
    } else {
      apiLogger.error(`API request failed: ${apiError.message}`, apiError, extra);
    }
    return Promise.reject(apiError);
  });

  return instance;
}
