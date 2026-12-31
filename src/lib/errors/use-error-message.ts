import { useMemo } from "react";
import { useTranslations } from "next-intl";
import { ApiError } from "@/lib/api-error";
import { FactoryName, useFactoryName } from "@/lib/factory-names";
import type enErrors from "../../../messages/en/errors.json";
import type { ErrorsTranslator } from "./zod-error-map";

const DUPLICATE_FIELDS = ["email", "username", "phone", "name", "invoiceNb"] as const;

type ErrorCode = keyof (typeof enErrors)["codes"];

/** The API sends factory sections and lines as codes, such as `vault`. */
const translateParams = (params: Record<string, string | number> = {}, factoryName: FactoryName) =>
  Object.fromEntries(
    Object.entries(params).map(([key, value]) => {
      if (key === "section" || key === "from" || key === "to") return [key, factoryName("sections", `${value}`)];
      if (key === "line") return [key, factoryName("lines", `${value}`)];
      return [key, value];
    }),
  );

export const createErrorMessage =
  (t: ErrorsTranslator, factoryName: FactoryName) =>
  (error: unknown): string => {
    if (!(error instanceof ApiError)) return t("api.unexpected");

    const { status, code, apiCode, params, messages, ref } = error;
    // Status 0 with an axios code means no response; without one it isn't a network error.
    if (status === 0) return code ? t("api.unreachable") : t("api.unexpected");
    if (status === 401) return t("api.sessionExpired");
    if (status === 403) return t("api.forbidden");
    if (status >= 500) return ref ? t("api.serverRef", { ref }) : t("api.server");

    if (apiCode && t.has(`codes.${apiCode as ErrorCode}`)) {
      return t(`codes.${apiCode as ErrorCode}`, translateParams(params, factoryName) as never);
    }

    if (status === 409) {
      const duplicate = messages[0]?.match(/^Duplicate value for (.+)$/)?.[1];
      if (duplicate) {
        const field = DUPLICATE_FIELDS.find((name) => name === duplicate);
        return field ? t("api.duplicate", { field: t(`fields.${field}`) }) : t("api.duplicateGeneric");
      }
    }

    if (messages.length > 1) return [t("api.invalidDetails"), ...messages].join("\n");
    return messages[0] ?? t("api.unexpected");
  };

/** Returns `getErrorMessage(error)`: the text to show in a toast for a caught error. */
export const useErrorMessage = () => {
  const t = useTranslations("errors");
  const factoryName = useFactoryName();
  return useMemo(() => createErrorMessage(t, factoryName), [t, factoryName]);
};
