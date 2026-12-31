import { ColumnDef } from '@tanstack/react-table';
import { createActionsColumn, RowActions } from '@/components/columns/actions-column';
import { IEmployee } from '@/types/employee';
import React from 'react';

export const createEmployeeColumns = (actions: RowActions<IEmployee>): ColumnDef<IEmployee>[] => [
  {
    header: 'Full Name',
    accessorKey: 'name',
    cell: ({ row }) => (
      <span className={row.original.active === false ? 'text-muted-foreground' : undefined}>
        {row.original.name}
        {row.original.active === false && ' (inactive)'}
      </span>
    ),
  },
  {
    header: 'Email',
    accessorKey: 'email',
  },
  {
    header: 'Position',
    accessorKey: 'position',
  },
  {
    header: 'Phone',
    accessorKey: 'phone',
  },
  {
    header: 'Salary',
    accessorKey: 'salary',
  },
  createActionsColumn(actions),
];
