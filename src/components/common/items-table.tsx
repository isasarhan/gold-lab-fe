"use client";
import React, { useMemo, useState } from "react";
import { ColumnDef } from "@tanstack/react-table";
import { createActionsColumn } from "@/components/columns/actions-column";
import ConfirmDeleteDialog from "./confirm-delete-dialog";
import Table from "./table";

export interface ItemsTableProps<T> {
  items: T[];
  columns: ColumnDef<T>[];
  /** What a row is, for the delete question, e.g. "receipt". */
  itemName: string;
  /** What deleting does, when the item is already saved. */
  deleteText?: string;
  onEdit?(value: NoInfer<T>, index: number): void;
  onDelete?(index: number, value: NoInfer<T>): unknown;
}

/** The lines of a form or a view page: every field is in the table, so rows don't open anything. */
const ItemsTable = <T,>({ items, columns, itemName, deleteText = "It will be removed from the list.", onEdit, onDelete }: ItemsTableProps<T>) => {
  const [deleting, setDeleting] = useState<{ item: T; index: number } | null>(null);
  const canDelete = !!onDelete;

  const allColumns = useMemo(
    () =>
      onEdit || canDelete
        ? [
            ...columns,
            createActionsColumn<T>({
              edit: onEdit,
              delete: canDelete ? (item, index) => setDeleting({ item, index }) : undefined,
            }),
          ]
        : columns,
    [columns, onEdit, canDelete],
  );

  return (
    <>
      <Table columns={allColumns} data={items} />
      {deleting && onDelete && (
        <ConfirmDeleteDialog
          title={`Delete this ${itemName}?`}
          description={deleteText}
          onConfirm={() => onDelete(deleting.index, deleting.item)}
          onClose={() => setDeleting(null)}
        />
      )}
    </>
  );
};

export default ItemsTable;
