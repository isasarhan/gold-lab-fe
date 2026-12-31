import React, { FC } from "react";
import { format } from "date-fns";
import { useTranslations } from "next-intl";
import { formatExactGrams } from "@/lib/currency";
import { useFactoryName } from "@/lib/factory-names";
import { cn } from "@/lib/utils";
import { IGoldHolder } from "@/types/factory";

/** Keeps numbers and Latin text in their own order on Arabic pages. */
export const Ltr: FC<{ children: React.ReactNode; className?: string }> = ({ children, className }) => (
  <bdi dir="ltr" className={cn("tabular-nums", className)}>
    {children}
  </bdi>
);

export const Grams: FC<{ value: number }> = ({ value }) => (
  <Ltr className={value < 0 ? "text-destructive" : undefined}>{formatExactGrams(value)}</Ltr>
);

export const DateTime: FC<{ value: string }> = ({ value }) => <Ltr>{format(new Date(value), "dd/MM/yyyy HH:mm")}</Ltr>;

/** "Engraving · Lara". Without a holder it's the kind of entry: an opening balance, or a melt. */
export const Holder: FC<{ holder: IGoldHolder | null; kind?: string }> = ({ holder, kind = "opening" }) => {
  const name = useFactoryName();
  if (!holder) return name("kinds", kind);
  return (
    <span>
      {name("sections", holder.section)}
      {holder.employee && <span className="text-muted-foreground"> · {holder.employee.name}</span>}
    </span>
  );
};

/** The same as text, for sentences. */
export const useHolderText = () => {
  const name = useFactoryName();
  return (holder: IGoldHolder | null) =>
    holder ? [name("sections", holder.section), holder.employee?.name].filter(Boolean).join(" · ") : name("kinds", "opening");
};

export const Pieces: FC<{ count: number }> = ({ count }) => useTranslations("factory.overview")("pieces", { count });
