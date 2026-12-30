import { createTranslator } from "next-intl";
import arPrint from "../../messages/ar/print.json";
import { PRINT_LOCALE } from "@/components/print/print-config";

// The printed slip is always Arabic (like the paper book), whatever language the app UI is in.
// Only the print namespace is imported, so the rest of the Arabic messages stay out of the bundle.
export const slipT = createTranslator({
  locale: PRINT_LOCALE,
  messages: { print: arPrint },
  namespace: "print",
});
