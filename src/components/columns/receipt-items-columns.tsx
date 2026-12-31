import { ColumnDef } from '@tanstack/react-table';
import { IِAddReceipt } from '@/types/receipts';
import React from 'react';

export const receiptItemColumns: ColumnDef<IِAddReceipt>[] = [
  {
    header: 'Weight',
    accessorKey: 'weight',
  },
  {
    header: 'Karat',
    accessorKey: 'karat',
  },
  {
    header: 'Cash',
    accessorKey: 'cash',
  },
  {
    header: 'Currency',
    accessorKey: 'currency',
  },
  {
    header: 'Description',
    accessorKey: 'description',
  },
];
