import React, { FC } from "react";
import { ColumnDef } from "@tanstack/react-table";
import { useTranslations } from "next-intl";
import { Badge } from "@/components/ui/badge";
import { useFactoryName } from "@/lib/factory-names";
import { Grams, Holder, Ltr } from "@/modules/admin/factory/components/gold-text";
import { IHolderLoss, ISectionLoss } from "@/types/factory";

type Text = "losses.section" | "closing.holder" | "fields.line" | "losses.received" | "losses.loss" | "losses.lossPure" | "losses.pct" | "losses.pieces" | "losses.recovered" | "losses.net";
const Header: FC<{ text: Text }> = ({ text }) => useTranslations("factory")(text);

const Name: FC<{ group: "sections" | "lines"; code: string }> = ({ group, code }) => useFactoryName()(group, code);

/** 0.194%, in red above the section's limit. */
const Percent: FC<{ row: ISectionLoss }> = ({ row: { lossPct, allowedLossPct, overLimit } }) => {
  const t = useTranslations("factory.losses");
  if (lossPct === null) return "-";
  return (
    <span className="inline-flex flex-wrap items-center justify-center gap-1.5">
      <Ltr className={overLimit ? "font-semibold text-destructive" : undefined}>{`${Number(lossPct.toFixed(3))}%`}</Ltr>
      {overLimit && <Badge variant="destructive">{t("overLimit", { limit: `\u2066${allowedLossPct}%\u2069` })}</Badge>}
    </span>
  );
};

const amounts = <Row extends ISectionLoss>(): ColumnDef<Row>[] => [
  { id: "received", header: () => <Header text="losses.received" />, cell: ({ row }) => <Grams value={row.original.received.weight} /> },
  { id: "loss", header: () => <Header text="losses.loss" />, cell: ({ row }) => <Grams value={row.original.loss.weight} /> },
  { id: "lossPure", header: () => <Header text="losses.lossPure" />, cell: ({ row }) => <Grams value={row.original.loss.pure} /> },
  { id: "pct", header: () => <Header text="losses.pct" />, cell: ({ row }) => <Percent row={row.original} /> },
  { id: "pieces", header: () => <Header text="losses.pieces" />, cell: ({ row }) => <Ltr>{row.original.count || "-"}</Ltr> },
];

export const sectionLossColumns: ColumnDef<ISectionLoss>[] = [
  { id: "section", header: () => <Header text="losses.section" />, cell: ({ row }) => <Name group="sections" code={row.original.section} /> },
  ...amounts<ISectionLoss>(),
  // Dust is collected from a whole section, so it isn't known per worker.
  { id: "recovered", header: () => <Header text="losses.recovered" />, cell: ({ row }) => <Grams value={row.original.recovered.pure} /> },
  { id: "net", header: () => <Header text="losses.net" />, cell: ({ row }) => <Grams value={row.original.net} /> },
];

export const holderLossColumns: ColumnDef<IHolderLoss>[] = [
  { id: "holder", header: () => <Header text="closing.holder" />, cell: ({ row }) => <Holder holder={row.original} /> },
  { id: "line", header: () => <Header text="fields.line" />, cell: ({ row }) => <Name group="lines" code={row.original.line} /> },
  ...amounts<IHolderLoss>(),
];
