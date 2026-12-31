"use client";
import React from "react";
import {
  ColumnDef,
  flexRender,
  getCoreRowModel,
  useReactTable,
} from "@tanstack/react-table";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Card, CardContent, CardHeader } from "../ui/card";
import PaginationComp from "./pagination";
import { cn } from "@/lib/utils";
import { Inbox } from "lucide-react";
import { useTranslations } from "next-intl";

export type Column<TData = any> = ColumnDef<TData>;

export interface TablePropsComp<TData, TValue> {
  columns: ColumnDef<TData, TValue>[];
  caption?: string;
  className?: string;
  data: TData[];
  total?: number;
  page?: number;
  pages?: number;
  /** The rows are from the previous filters or page while the new ones load. */
  isUpdating?: boolean;
  /** Opens the record. The view icon does the same for the keyboard. */
  onRowClick?: (item: TData) => void;
}

/** Clicks on these do their own thing instead of opening the row. */
const INTERACTIVE = "a, button, input, label, [role=switch]";

const isRowClick = ({ target, currentTarget }: React.MouseEvent) =>
  target instanceof Element &&
  // React also sends clicks from dialogs opened in the row, which are elsewhere on the page.
  currentTarget.contains(target) &&
  !target.closest(INTERACTIVE) &&
  // Selecting text to copy it ends with a click.
  !window.getSelection()?.toString();

const TableComp = <TData, TValue>({
  data,
  className,
  columns,
  caption,
  page,
  pages,
  total,
  isUpdating = false,
  onRowClick,
}: TablePropsComp<TData, TValue>) => {
  const t = useTranslations("common.table");
  const table = useReactTable({
    data,
    columns,
    getCoreRowModel: getCoreRowModel(),
  });

  const hasPagination = page && pages && total;

  const rowProps = (item: TData) =>
    onRowClick && { onClick: (e: React.MouseEvent) => isRowClick(e) && onRowClick(item) };

  return (
    <div
      aria-busy={isUpdating}
      className={cn(
        "w-full space-y-3 transition-opacity motion-reduce:transition-none",
        isUpdating && "opacity-60",
        className,
      )}
    >
      {/* Desktop / Tablet */}
      <div className="hidden sm:block">
        <Card className="gap-0 overflow-hidden rounded-xl border border-border py-0 shadow-sm">
          {caption && (
            <CardHeader className="border-b border-primary/20 bg-primary/8 px-6 py-3">
              <p className="text-sm font-medium text-primary">
                {caption}
              </p>
            </CardHeader>
          )}
          <div className="max-h-130 overflow-auto">
            <Table>
              <TableHeader className="sticky top-0 z-10">
                {table.getHeaderGroups().map((headerGroup) => (
                  <TableRow
                    key={headerGroup.id}
                    className="border-b border-primary/20 bg-primary/10 hover:bg-primary/10"
                  >
                    {headerGroup.headers.map((header) => (
                      <TableHead
                        key={header.id}
                        className="h-11 px-4 text-center text-xs font-semibold uppercase tracking-wider text-primary"
                      >
                        {header.isPlaceholder
                          ? null
                          : flexRender(
                              header.column.columnDef.header,
                              header.getContext(),
                            )}
                      </TableHead>
                    ))}
                  </TableRow>
                ))}
              </TableHeader>
              <TableBody>
                {table.getRowModel().rows.length ? (
                  table.getRowModel().rows.map((row, index) => (
                    <TableRow
                      key={row.id}
                      {...rowProps(row.original)}
                      className={cn(
                        onRowClick && "cursor-pointer",
                        "transition-colors hover:bg-accent/60",
                        index % 2 === 0 ? "bg-card" : "bg-primary/5",
                      )}
                    >
                      {row.getVisibleCells().map((cell) => (
                        <TableCell
                          key={cell.id}
                          className="px-4 py-3 text-center text-sm"
                        >
                          {flexRender(
                            cell.column.columnDef.cell,
                            cell.getContext(),
                          )}
                        </TableCell>
                      ))}
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell
                      colSpan={columns.length}
                      className="h-48 text-center"
                    >
                      <div className="flex flex-col items-center justify-center gap-2 text-muted-foreground">
                        <Inbox className="h-10 w-10 opacity-30" />
                        <p className="text-sm">{t("none")}</p>
                      </div>
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </Card>
      </div>

      {/* Mobile */}
      <div className="grid grid-cols-1 gap-3 sm:hidden">
        {table.getRowModel().rows.length ? (
          table.getRowModel().rows.map((row) => (
            <Card
              key={row.id}
              {...rowProps(row.original)}
              className={cn(
                "gap-0 overflow-hidden rounded-xl border py-0 shadow-sm transition-shadow hover:shadow-md",
                onRowClick && "cursor-pointer",
              )}
            >
              <div className="h-1 w-full bg-primary/60" />
              <div className="space-y-2.5 p-4">
                {row.getVisibleCells().map((cell) => (
                  <div
                    key={cell.id}
                    className="flex items-start justify-between gap-4 text-sm"
                  >
                    <span className="shrink-0 font-medium text-muted-foreground">
                      {flexRender(
                        cell.column.columnDef.header,
                        cell.getContext() as any,
                      )}
                    </span>
                    <span className="text-end font-medium text-foreground">
                      {flexRender(
                        cell.column.columnDef.cell,
                        cell.getContext(),
                      )}
                    </span>
                  </div>
                ))}
              </div>
            </Card>
          ))
        ) : (
          <Card className="flex h-40 flex-col items-center justify-center gap-2 rounded-xl border text-muted-foreground shadow-sm">
            <Inbox className="h-8 w-8 opacity-30" />
            <p className="text-sm">{t("none")}</p>
          </Card>
        )}
      </div>

      {hasPagination ? (
        <div className="flex flex-col items-center gap-3 rounded-xl border bg-card px-4 py-2.5 shadow-sm sm:flex-row sm:justify-between">
          <div className="flex items-center gap-2">
            <span className="text-sm text-muted-foreground">{t("total")}</span>
            <span className="rounded-md bg-primary/10 px-2.5 py-0.5 text-sm font-semibold text-primary">
              {total}
            </span>
          </div>
          <div>
            <PaginationComp page={page} pages={pages} total={total} />
          </div>
        </div>
      ) : null}
    </div>
  );
};

export default TableComp;
