import { ColumnDef } from '@tanstack/react-table';
import { createActionsColumn, RowActions } from '@/components/columns/actions-column';
import { ISupplier } from '@/types/supplier';
import React from 'react';

export const createSupplierColumns = (actions: RowActions<ISupplier>): ColumnDef<ISupplier>[] => [
  {
    header: 'Full Name',
    accessorKey: 'name',
  },
  {
    header: 'Phone',
    accessorKey: 'phone',
  },
  {
    id: 'gold',
    header: 'Gold',
    cell: ({ row }) => <div>{row.original.weight?.toFixed(2)}</div>,
  },
  {
    id: 'cash',
    header: 'Cash',
    cell: ({ row }) => <div>{row.original.cash?.toFixed(2)}</div>,
  },
  {
    header: 'Silver',
    accessorKey: 'silver',
  },
  {
    header: 'Description',
    accessorKey: 'description',
  },
  createActionsColumn(actions),
];
