import { ColumnDef } from '@tanstack/react-table';
import { Pen, Trash } from 'lucide-react';
import React from 'react';
import { Button } from '@/components/ui/button';
import { formatUsd } from '@/lib/currency';
import { dateFormatter } from '@/lib/dateFormatter';
import { fromDay } from '@/lib/dates';
import { EXPENSE_TYPE_LABELS, IExpense } from '@/types/expense';

interface Actions {
  onEdit: (expense: IExpense) => void;
  onDelete: (expense: IExpense) => void;
}

/** Without `actions` the table is read-only. */
export const createExpenseColumns = (actions?: Actions): ColumnDef<IExpense>[] => [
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
  ...(actions
    ? [
        {
          id: 'actions',
          header: 'Actions',
          cell: ({ row }) => (
            <div className="flex justify-center gap-1">
              <Button variant="ghost" size="icon" aria-label="Edit expense" onClick={() => actions.onEdit(row.original)}>
                <Pen />
              </Button>
              <Button variant="ghost" size="icon" aria-label="Delete expense" onClick={() => actions.onDelete(row.original)}>
                <Trash />
              </Button>
            </div>
          ),
        } as ColumnDef<IExpense>,
      ]
    : []),
];
