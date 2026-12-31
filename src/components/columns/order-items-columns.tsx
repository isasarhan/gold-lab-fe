import { ColumnDef } from '@tanstack/react-table';
import { IOrder } from '@/types/invoice';
import React from 'react';

export const orderItemColumns: ColumnDef<IOrder>[] = [
  {
    header: 'Weight',
    accessorKey: 'weight',
  },
  {
    header: 'Karat',
    accessorKey: 'karat',
  },
  {
    header: 'Per Gram',
    accessorKey: 'perGram',
  },
  {
    header: 'Per Item',
    accessorKey: 'perItem',
  },
  {
    header: 'Type',
    accessorKey: 'type',
  },
  {
    header: 'Quantity',
    accessorKey: 'quantity',
  },
  {
    header: 'Description',
    accessorKey: 'description',
  },
];
