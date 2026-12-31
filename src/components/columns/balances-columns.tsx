import { ColumnDef } from '@tanstack/react-table';
import { createActionsColumn, RowActions } from '@/components/columns/actions-column';
import { IBalance } from '@/types/balance';
import React from 'react';

export const createBalanceColumns = (actions: RowActions<IBalance>): ColumnDef<IBalance>[] => [
  {
    id: 'customer',
    header: 'Customer',
    cell: ({ row }) => (
      <div className="flex justify-center items-center w-full">
        {row.original.customer.name}
      </div>
    ),
  },
  {
    id: 'gold',
    header: 'Gold',
    cell: ({ row }) => <span>{row.original.gold.toFixed(2)}</span>,
  },
  {
    id: 'cash',
    header: 'Cash',
    cell: ({ row }) => <span>{row.original.cash.toFixed(2)}</span>,
  },
  createActionsColumn(actions),
];
