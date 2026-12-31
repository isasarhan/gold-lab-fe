import { ColumnDef } from '@tanstack/react-table';
import { createActionsColumn, RowActions } from '@/components/columns/actions-column';
import { ISupply } from '@/types/supply';
import { dateFormatter } from '@/lib/dateFormatter';
import React from 'react';
import { ISupplier } from '@/types/supplier';

export const createSupplyColumns = (actions: RowActions<ISupply>): ColumnDef<ISupply>[] => [
  {
    id: 'supplier',
    header: 'Supplier',
    cell: ({ row }) => <div>{(row.original.supplier as ISupplier | null)?.name}</div>,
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
    id: 'perGram',
    header: 'Per Gram',
    cell: ({ row }) => <div>{row.original.perGram?.toFixed(2)}</div>,
  },
  createActionsColumn(actions),
];
