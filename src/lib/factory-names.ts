import { useMemo } from "react";
import { useTranslations } from "next-intl";
import type enFactory from "../../messages/en/factory.json";

type NameGroup = keyof Pick<typeof enFactory, "lines" | "sections" | "forms" | "colors" | "kinds">;

export type FactoryName = (group: NameGroup, code: string) => string;

/** laser-cut → Laser cut, for a code that was added in the settings and has no translation yet. */
const readable = (code: string) => {
  const text = code.replaceAll("-", " ");
  return text.charAt(0).toUpperCase() + text.slice(1);
};

interface Translator {
  (key: never): string;
  has: (key: never) => boolean;
}

/** Names codes with a translator of the `factory` texts, in whatever language it has. */
export const factoryNameFrom =
  (t: Translator): FactoryName =>
  (group, code) => {
    const key = `${group}.${code}` as never;
    return t.has(key) ? t(key) : readable(code);
  };

/** Returns `name("sections", "vault")`: the name of a factory code in the UI language. */
export const useFactoryName = (): FactoryName => {
  const t = useTranslations("factory");
  return useMemo(() => factoryNameFrom(t as unknown as Translator), [t]);
};
