import React, { FC } from "react";
import { ColumnDef } from "@tanstack/react-table";
import { useTranslations } from "next-intl";
import { createActionsColumn } from "@/components/columns/actions-column";
import { RecordNumber } from "@/components/columns/melt-columns";
import { sumGrams } from "@/lib/factory-gold";
import { DateTime, Grams, Holder } from "@/modules/admin/factory/components/gold-text";
import { IClosing } from "@/types/factory";

type Text = "fields.no" | "fields.date" | "closing.holder" | "closing.expected" | "closing.weighed" | "closing.loss" | "closing.lossPure";
const Header: FC<{ text: Text }> = ({ text }) => useTranslations("factory")(text);

export const createClosingColumns = (view: (closing: IClosing) => void): ColumnDef<IClosing>[] => [
  { id: "no", header: () => <Header text="fields.no" />, cell: ({ row }) => <RecordNumber {...row.original} /> },
  { id: "date", header: () => <Header text="fields.date" />, cell: ({ row }) => <DateTime value={row.original.date} /> },
  { id: "holder", header: () => <Header text="closing.holder" />, cell: ({ row }) => <Holder holder={row.original} /> },
  {
    id: "expected",
    header: () => <Header text="closing.expected" />,
    cell: ({ row }) => <Grams value={sumGrams(row.original.lines.map(({ expected }) => expected.weight))} />,
  },
  {
    id: "weighed",
    header: () => <Header text="closing.weighed" />,
    cell: ({ row }) => <Grams value={sumGrams(row.original.lines.map(({ weighed }) => weighed.weight))} />,
  },
  { id: "loss", header: () => <Header text="closing.loss" />, cell: ({ row }) => <Grams value={sumGrams(row.original.lines.map(({ loss }) => loss))} /> },
  {
    id: "lossPure",
    header: () => <Header text="closing.lossPure" />,
    cell: ({ row }) => <Grams value={sumGrams(row.original.lines.map(({ lossPure }) => lossPure))} />,
  },
  createActionsColumn({ view }),
];
