import { createTranslator } from "next-intl";
import arFactory from "../../messages/ar/factory.json";
import { PRINT_LOCALE } from "@/components/print/print-config";
import { factoryNameFrom } from "@/lib/factory-names";

// Apart from print-translator.ts, so invoices and receipts don't load the factory texts.
const t = createTranslator({ locale: PRINT_LOCALE, messages: { factory: arFactory }, namespace: "factory" });

/** The name of a factory code on a printed slip: always Arabic. */
export const slipFactoryName = factoryNameFrom(t);
