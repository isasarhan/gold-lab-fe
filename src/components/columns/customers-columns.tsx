import { ColumnDef } from '@tanstack/react-table';
import { createActionsColumn, RowActions } from '@/components/columns/actions-column';
import { ICustomer } from '@/types/customer';
import React from 'react';

export const createCustomerColumns = (actions: RowActions<ICustomer>): ColumnDef<ICustomer>[] => [
  {
    header: 'Full Name',
    accessorKey: 'name',
  },
  {
    header: 'Email',
    accessorKey: 'email',
  },
  {
    header: 'Phone',
    accessorKey: 'phone',
  },
  {
    header: 'Location',
    accessorKey: 'location',
  },
  {
    header: 'Type',
    accessorKey: 'type',
  },
  createActionsColumn(actions),
];
