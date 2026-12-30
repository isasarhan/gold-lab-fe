import type common from "../messages/en/common.json";
import type errors from "../messages/en/errors.json";
import type print from "../messages/en/print.json";
import type { Locale } from "./i18n/config";

// Type-checks translation keys against the English messages.
declare module "next-intl" {
  interface AppConfig {
    Locale: Locale;
    Messages: {
      common: typeof common;
      errors: typeof errors;
      print: typeof print;
    };
  }
}
