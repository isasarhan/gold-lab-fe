import { ColumnDef } from '@tanstack/react-table';
import { ISupplyPayment } from '@/types/supply-payments';
import { dateFormatter } from '@/lib/dateFormatter';
import React from 'react';

export const paymentItemColumns: ColumnDef<ISupplyPayment>[] = [
  {
    header: 'Invoice #',
    accessorKey: 'invoiceNb',
  },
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
    id: 'date',
    header: 'Date',
    cell: ({ row }) => <div>{dateFormatter(row.original.date.toString())}</div>,
  },
  {
    header: 'Description',
    accessorKey: 'description',
  },
];
