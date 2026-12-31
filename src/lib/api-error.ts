import axios from "axios";

const REQUEST_ID_HEADER = "x-request-id";

/** A failed API call, carrying what the backend said (status, message, request id). */
export class ApiError extends Error {
  readonly status: number;
  /** The API's messages as sent; validation errors have one per problem. */
  readonly messages: string[];
  readonly code?: string;
  /** The API's own error code, for errors with a translated text (`errors.codes`), and the values in that text. */
  readonly apiCode?: string;
  readonly params?: Record<string, string | number>;
  readonly requestId?: string;
  readonly method?: string;
  readonly path?: string;

  constructor(
    message: string,
    opts: { status: number; messages?: string[]; code?: string; apiCode?: string; params?: Record<string, string | number>; requestId?: string; method?: string; path?: string; cause?: unknown },
  ) {
    super(message, { cause: opts.cause });
    this.name = "ApiError";
    this.status = opts.status;
    this.messages = opts.messages ?? [];
    this.code = opts.code;
    this.apiCode = opts.apiCode;
    this.params = opts.params;
    this.requestId = opts.requestId;
    this.method = opts.method;
    this.path = opts.path;
  }

  get isClientError() {
    return this.status >= 400 && this.status < 500;
  }

  /** Short id users can quote when reporting a problem. */
  get ref() {
    return this.requestId?.slice(0, 8);
  }

  static fromAxios(error: unknown): ApiError {
    if (error instanceof ApiError) return error;
    if (!axios.isAxiosError(error)) {
      return new ApiError(error instanceof Error ? error.message : "Unexpected error", { status: 0, cause: error });
    }

    const data = error.response?.data as {
      message?: string | string[]; error?: string; requestId?: string; code?: string; params?: Record<string, string | number>;
    } | undefined;
    const status = error.response?.status ?? 0;
    const requestId =
      data?.requestId ??
      (error.response?.headers?.[REQUEST_ID_HEADER] as string | undefined) ??
      (error.config?.headers?.[REQUEST_ID_HEADER] as string | undefined);

    let message = Array.isArray(data?.message) ? data.message.join(", ") : data?.message;
    if (!message) message = status === 0 ? "Unable to reach the server" : error.message;
    if (status >= 500 && requestId) message = `${message} (ref ${requestId.slice(0, 8)})`;

    // No `cause`: the AxiosError holds the request config/socket, including the
    // Authorization header, and Next/Sentry print or upload an error's cause.
    return new ApiError(message, {
      status,
      messages: data?.message ? [data.message].flat() : [],
      code: error.code,
      apiCode: data?.code,
      params: data?.params,
      requestId,
      method: error.config?.method?.toUpperCase(),
      path: error.config?.url,
    });
  }
}
