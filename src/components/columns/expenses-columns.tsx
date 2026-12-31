import { ColumnDef } from '@tanstack/react-table';
import { createActionsColumn, RowActions } from '@/components/columns/actions-column';
import React from 'react';
import { formatUsd } from '@/lib/currency';
import { dateFormatter } from '@/lib/dateFormatter';
import { fromDay } from '@/lib/dates';
import { EXPENSE_TYPE_LABELS, IExpense } from '@/types/expense';

export const createExpenseColumns = (actions: RowActions<IExpense>): ColumnDef<IExpense>[] => [
  {
    id: 'date',
    header: 'Date',
    cell: ({ row }) => dateFormatter(fromDay(row.original.date).toString()),
  },
  { id: 'category', header: 'Category', cell: ({ row }) => row.original.category?.name ?? '-' },
  { id: 'type', header: 'Type', cell: ({ row }) => EXPENSE_TYPE_LABELS[row.original.type] },
  {
    id: 'description',
    header: 'Description',
    cell: ({ row }) => <span className="whitespace-pre-wrap wrap-anywhere">{row.original.description || '-'}</span>,
  },
  { id: 'amount', header: 'Amount', cell: ({ row }) => formatUsd(row.original.amount) },
  createActionsColumn(actions),
];
