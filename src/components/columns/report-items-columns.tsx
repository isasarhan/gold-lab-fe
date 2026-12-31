import { ColumnDef } from '@tanstack/react-table';
import { IReport } from '@/types/daily-workflow';
import React from 'react';

export const reportItemColumns: ColumnDef<IReport>[] = [
  {
    header: 'From',
    accessorKey: 'from',
  },
  {
    header: 'To',
    accessorKey: 'to',
  },
  {
    header: 'Karat',
    accessorKey: 'karat',
  },
  {
    header: 'Weight',
    accessorKey: 'weight',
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
