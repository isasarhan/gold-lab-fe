"use client";
import { useEffect } from "react";
import { useTranslations } from "next-intl";
import { z } from "zod";
import { createZodErrorMap } from "@/lib/errors/zod-error-map";

/** Makes every Zod schema report errors in the current UI language. */
export const ZodErrorMap = () => {
  const t = useTranslations("errors");

  // In an effect, so the server never keeps one user's language in Zod's global config.
  useEffect(() => {
    z.config({ customError: createZodErrorMap(t) });
  }, [t]);

  return null;
};
