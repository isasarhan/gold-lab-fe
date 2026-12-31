import React, { FC } from "react";
import { ColumnDef } from "@tanstack/react-table";
import { useTranslations } from "next-intl";
import { createActionsColumn } from "@/components/columns/actions-column";
import { Badge } from "@/components/ui/badge";
import { formatKarat } from "@/lib/currency";
import { DateTime, Grams, Ltr } from "@/modules/admin/factory/components/gold-text";
import { IMelt } from "@/types/factory";

type Text = "fields.no" | "fields.date" | "melting.weightIn" | "melting.alloy" | "melting.out" | "closing.loss" | "closing.lossPure";
const Header: FC<{ text: Text }> = ({ text }) => useTranslations("factory")(text);

export const RecordNumber: FC<{ no: number; reversedAt: string | null }> = ({ no, reversedAt }) => {
  const t = useTranslations("factory.movements");
  return (
    <span className="inline-flex items-center gap-1.5">
      <Ltr>{no}</Ltr>
      {reversedAt && <Badge variant="outline">{t("reversed")}</Badge>}
    </span>
  );
};

export const createMeltColumns = (view: (melt: IMelt) => void): ColumnDef<IMelt>[] => [
  { id: "no", header: () => <Header text="fields.no" />, cell: ({ row }) => <RecordNumber {...row.original} /> },
  { id: "date", header: () => <Header text="fields.date" />, cell: ({ row }) => <DateTime value={row.original.date} /> },
  { id: "in", header: () => <Header text="melting.weightIn" />, cell: ({ row }) => <Grams value={row.original.weightIn} /> },
  { id: "alloy", header: () => <Header text="melting.alloy" />, cell: ({ row }) => <Grams value={row.original.alloy} /> },
  {
    id: "out",
    header: () => <Header text="melting.out" />,
    cell: ({ row: { original: { output } } }) => (
      <span>
        <Grams value={output.weight} /> <Ltr className="text-muted-foreground">{`${output.karatGroup} (${formatKarat(output.karat)})`}</Ltr>
      </span>
    ),
  },
  { id: "loss", header: () => <Header text="closing.loss" />, cell: ({ row }) => <Grams value={row.original.loss} /> },
  { id: "lossPure", header: () => <Header text="closing.lossPure" />, cell: ({ row }) => <Grams value={row.original.lossPure} /> },
  createActionsColumn({ view }),
];
