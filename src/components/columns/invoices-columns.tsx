import { ColumnDef } from '@tanstack/react-table';
import { createActionsColumn, RowActions } from '@/components/columns/actions-column';
import { IInvoice } from '@/types/invoice';
import { dateFormatter } from '@/lib/dateFormatter';
import React from 'react';

export const createInvoiceColumns = (actions: RowActions<IInvoice>): ColumnDef<IInvoice>[] => [
  {
    header: 'Invoice #',
    accessorKey: 'invoiceNb',
  },
  {
    id: 'customer',
    header: 'Customer',
    cell: ({ row }) => row.original.customer?.name ?? '-',
  },
  {
    id: 'date',
    header: 'Date',
    cell: ({ row }) => <div>{dateFormatter(row.original.date.toString())}</div>,
  },
  {
    id: 'totalWeight',
    header: 'Total Weight',
    cell: ({ row }) => <div>{row.original.totalWeight?.toFixed(2)}</div>,
  },
  {
    id: 'totalCash',
    header: 'Total Cash',
    cell: ({ row }) => <div>{row.original.totalCash?.toFixed(2)}</div>,
  },
  createActionsColumn(actions),
];
