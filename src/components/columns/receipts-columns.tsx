import { ColumnDef } from '@tanstack/react-table';
import { createActionsColumn, RowActions } from '@/components/columns/actions-column';
import { IِReceipt } from '@/types/receipts';
import { dateFormatter } from '@/lib/dateFormatter';
import React from 'react';

/** The lines of one receipt, on its page. */
export const receiptLineColumns: ColumnDef<IِReceipt>[] = [
  {
    header: 'Invoice #',
    accessorKey: 'invoiceNb',
  },
  {
    header: 'Weight',
    accessorKey: 'weight',
  },
  {
    header: 'Karat',
    accessorKey: 'karat',
  },
  {
    header: 'Cash',
    accessorKey: 'cash',
  },
  {
    header: 'Currency',
    accessorKey: 'currency',
  },
  {
    id: 'date',
    header: 'Date',
    cell: ({ row }) => <div>{dateFormatter(row.original.date.toString())}</div>,
  },
];

export const createReceiptColumns = (actions: RowActions<IِReceipt>): ColumnDef<IِReceipt>[] => [
  {
    id: 'customer',
    header: 'Customer',
    cell: ({ row }) => row.original.customer?.name ?? '-',
  },
  ...receiptLineColumns,
  createActionsColumn(actions),
];
