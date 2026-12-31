import type { Locale } from "./config";

// One JSON file per namespace and locale. Add a new area (e.g. "invoices") by
// creating messages/en/<ns>.json + messages/ar/<ns>.json and listing it here.
export const loadMessages = async (locale: Locale) => ({
  common: (await import(`../../messages/${locale}/common.json`)).default,
  errors: (await import(`../../messages/${locale}/errors.json`)).default,
  factory: (await import(`../../messages/${locale}/factory.json`)).default,
  print: (await import(`../../messages/${locale}/print.json`)).default,
});
