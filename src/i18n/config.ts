export const locales = ["en", "ar"] as const;
export type Locale = (typeof locales)[number];

export const defaultLocale: Locale = "en";
export const LOCALE_COOKIE = "NEXT_LOCALE";

export const isLocale = (value?: string): value is Locale =>
  !!value && (locales as readonly string[]).includes(value);

export const isRtl = (locale: string) => locale === "ar";
