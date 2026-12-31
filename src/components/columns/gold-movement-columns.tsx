import React, { FC } from "react";
import { ColumnDef } from "@tanstack/react-table";
import { useTranslations } from "next-intl";
import { createActionsColumn } from "@/components/columns/actions-column";
import { Badge } from "@/components/ui/badge";
import { useFactoryName } from "@/lib/factory-names";
import { DateTime, Grams, Holder, Ltr } from "@/modules/admin/factory/components/gold-text";
import type enFactory from "../../../messages/en/factory.json";
import { IGoldMovement } from "@/types/factory";

const Header: FC<{ field: keyof (typeof enFactory)["fields"] }> = ({ field }) => useTranslations("factory.fields")(field);

const Labels: FC<{ movement: IGoldMovement }> = ({ movement: { form, color, batchNo } }) => {
  const name = useFactoryName();
  return (
    <span>
      {name("forms", form)}
      <span className="text-muted-foreground">
        {color && ` · ${name("colors", color)}`}
        {batchNo && <> · <bdi>{batchNo}</bdi></>}
      </span>
    </span>
  );
};

const Number: FC<{ movement: IGoldMovement }> = ({ movement: { no, kind, reversedBy } }) => {
  const t = useTranslations("factory.movements");
  const name = useFactoryName();
  return (
    <span className="inline-flex flex-wrap items-center justify-center gap-1.5">
      <Ltr>{no}</Ltr>
      {reversedBy && <Badge variant="outline">{t("reversed")}</Badge>}
      {kind !== "transfer" && <Badge variant="secondary">{name("kinds", kind)}</Badge>}
    </span>
  );
};

export const createGoldMovementColumns = (view: (movement: IGoldMovement) => void): ColumnDef<IGoldMovement>[] => [
  { id: "no", header: () => <Header field="no" />, cell: ({ row }) => <Number movement={row.original} /> },
  { id: "date", header: () => <Header field="date" />, cell: ({ row }) => <DateTime value={row.original.date} /> },
  { id: "from", header: () => <Header field="from" />, cell: ({ row }) => <Holder holder={row.original.from} kind={row.original.kind} /> },
  { id: "to", header: () => <Header field="to" />, cell: ({ row }) => <Holder holder={row.original.to} kind={row.original.kind} /> },
  { id: "form", header: () => <Header field="form" />, cell: ({ row }) => <Labels movement={row.original} /> },
  { id: "karat", header: () => <Header field="karat" />, cell: ({ row }) => <Ltr>{row.original.karatGroup}</Ltr> },
  { id: "weight", header: () => <Header field="weight" />, cell: ({ row }) => <Grams value={row.original.weight} /> },
  { id: "count", header: () => <Header field="count" />, cell: ({ row }) => <Ltr>{row.original.count ?? "-"}</Ltr> },
  createActionsColumn({ view }),
];
