"use client";
import React, { FC } from "react";
import { ColumnDef } from "@tanstack/react-table";
import { useTranslations } from "next-intl";
import { Eye, LucideIcon, Pen, Trash } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

/** Either the page to open, or what to do with the row. */
export type RowAction<T> = { href: (item: T) => string } | ((item: T, index: number) => void);

/** Only the actions passed are shown. */
export interface RowActions<T> {
  view?: RowAction<T>;
  edit?: RowAction<T>;
  delete?: RowAction<T>;
}

const ICONS: [keyof RowActions<unknown>, LucideIcon][] = [
  ["view", Eye],
  ["edit", Pen],
  ["delete", Trash],
];

const ActionsHeader: FC = () => useTranslations("common.table")("actions");

const ActionsCell = <T,>({ item, index, actions }: { item: T; index: number; actions: RowActions<T> }) => {
  const t = useTranslations("common.table");

  return (
    <div className="flex justify-center gap-1">
      {ICONS.map(([name, Icon]) => {
        const action = actions[name];
        if (!action) return null;
        const props = {
          variant: "ghost",
          size: "icon",
          className: name === "delete" ? "size-8 text-destructive hover:text-destructive" : "size-8",
          "aria-label": t(name),
          title: t(name),
        } as const;

        return typeof action === "function" ? (
          <Button key={name} type="button" {...props} onClick={() => action(item, index)}>
            <Icon />
          </Button>
        ) : (
          <Button key={name} asChild {...props}>
            <Link href={action.href(item)}>
              <Icon />
            </Link>
          </Button>
        );
      })}
    </div>
  );
};

/** The last column of every table: view, edit and delete icons. */
export const createActionsColumn = <T,>(actions: RowActions<T>): ColumnDef<T> => ({
  id: "actions",
  header: () => <ActionsHeader />,
  cell: ({ row }) => <ActionsCell item={row.original} index={row.index} actions={actions} />,
});
