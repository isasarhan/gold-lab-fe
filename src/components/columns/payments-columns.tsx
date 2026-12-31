import { ColumnDef } from '@tanstack/react-table';
import { createActionsColumn, RowActions } from '@/components/columns/actions-column';
import { ISupplyPayment } from '@/types/supply-payments';
import { dateFormatter } from '@/lib/dateFormatter';
import React from 'react';

export const createPaymentColumns = (actions: RowActions<ISupplyPayment>): ColumnDef<ISupplyPayment>[] => [
  {
    id: 'supplier',
    header: 'Supplier',
    cell: ({ row }) => <div>{(row.original.supplier as any)?.name}</div>,
  },
  {
    header: 'Invoice #',
    accessorKey: 'invoiceNb',
  },
  {
    id: 'date',
    header: 'Date',
    cell: ({ row }) => <div>{dateFormatter(row.original.date.toString())}</div>,
  },
  {
    id: 'weight',
    header: 'Weight',
    cell: ({ row }) => <div>{row.original.weight?.toFixed(2)}</div>,
  },
  {
    header: 'Karat',
    accessorKey: 'karat',
  },
  {
    id: 'cash',
    header: 'Cash',
    cell: ({ row }) => <div>{row.original.cash?.toFixed(2)}</div>,
  },
  createActionsColumn(actions),
];
