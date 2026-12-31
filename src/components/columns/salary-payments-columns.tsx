import { ColumnDef } from '@tanstack/react-table';
import { createActionsColumn, RowActions } from '@/components/columns/actions-column';
import React from 'react';
import { dateFormatter } from '@/lib/dateFormatter';
import { fromDay } from '@/lib/dates';
import { ISalaryPayment } from '@/types/salary-payment';

export const createSalaryPaymentColumns = (actions: RowActions<ISalaryPayment>): ColumnDef<ISalaryPayment>[] => [
  { header: 'Employee', accessorKey: 'employee.name' },
  {
    id: 'date',
    header: 'Date',
    cell: ({ row }) => dateFormatter(fromDay(row.original.date).toString()),
  },
  {
    id: 'type',
    header: 'Type',
    cell: ({ row }) => <span className="capitalize">{row.original.type}</span>,
  },
  { id: 'amount', header: 'Amount', cell: ({ row }) => `$${row.original.amount}` },
  { id: 'salary', header: 'Salary', cell: ({ row }) => `$${row.original.employee.salary}` },
  { id: 'description', header: 'Description', cell: ({ row }) => row.original.description || '-' },
  createActionsColumn(actions),
];
