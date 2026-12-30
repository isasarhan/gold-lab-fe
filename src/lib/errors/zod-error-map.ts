import type { useTranslations } from "next-intl";
import type { z } from "zod";

export type ErrorsTranslator = ReturnType<typeof useTranslations<"errors">>;

const isEmpty = (value: unknown) => value === undefined || value === null || value === "";

/** Turns any Zod issue without its own schema message into text for the user. */
export const createZodErrorMap =
  (t: ErrorsTranslator): z.core.$ZodErrorMap =>
  (issue) => {
    // Phone rules are a length or a regex; "Invalid format" wouldn't tell the user much.
    if (issue.path?.at(-1) === "phone" && !isEmpty(issue.input)) return t("validation.phone");

    switch (issue.code) {
      case "invalid_type":
        // z.coerce.number() turns a missing value into NaN before this runs.
        if (issue.expected === "number") return t("validation.number");
        if (isEmpty(issue.input)) return t("validation.required");
        if (issue.expected === "date") return t("validation.date");
        return t("validation.invalid");
      case "too_small":
        if (issue.origin === "string") {
          return issue.input === ""
            ? t("validation.required")
            : t("validation.minLength", { min: Number(issue.minimum) });
        }
        if (issue.origin === "number") return t("validation.min", { min: Number(issue.minimum) });
        return t("validation.invalid");
      case "too_big":
        if (issue.origin === "string") return t("validation.maxLength", { max: Number(issue.maximum) });
        if (issue.origin === "number") return t("validation.max", { max: Number(issue.maximum) });
        return t("validation.invalid");
      case "invalid_value":
        return isEmpty(issue.input) ? t("validation.select") : t("validation.selectValid");
      case "invalid_format":
        if (issue.path?.at(-1) === "phone") return t("validation.required");
        return issue.format === "email" ? t("validation.email") : t("validation.format");
      default:
        return t("validation.invalid");
    }
  };
