import { ColumnDef } from '@tanstack/react-table';
import { SupplyValues } from '@/components/form/SupplyForm/validation';
import { dateFormatter } from '@/lib/dateFormatter';
import React from 'react';

export const supplyItemColumns: ColumnDef<SupplyValues>[] = [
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
    header: 'Type',
    accessorKey: 'type',
  },
  {
    id: 'date',
    header: 'Date',
    cell: ({ row }) => <div>{dateFormatter(row.original.date.toString())}</div>,
  },
  {
    header: 'Description',
    accessorKey: 'description',
  },
];
