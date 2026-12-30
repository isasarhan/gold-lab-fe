import { ColumnDef } from '@tanstack/react-table';
import { Pen, Trash } from 'lucide-react';
import React from 'react';
import { Button } from '@/components/ui/button';
import { dateFormatter } from '@/lib/dateFormatter';
import { fromDay } from '@/lib/dates';
import { ISalaryPayment } from '@/types/salary-payment';

interface Actions {
  onEdit: (payment: ISalaryPayment) => void;
  onDelete: (payment: ISalaryPayment) => void;
}

/** Without `actions` the table is read-only. */
export const createSalaryPaymentColumns = (actions?: Actions): ColumnDef<ISalaryPayment>[] => [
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
  ...(actions
    ? [
        {
          id: 'actions',
          header: 'Actions',
          cell: ({ row }) => (
            <div className="flex justify-center gap-1">
              <Button variant="ghost" size="icon" aria-label="Edit payment" onClick={() => actions.onEdit(row.original)}>
                <Pen />
              </Button>
              <Button variant="ghost" size="icon" aria-label="Delete payment" onClick={() => actions.onDelete(row.original)}>
                <Trash />
              </Button>
            </div>
          ),
        } as ColumnDef<ISalaryPayment>,
      ]
    : []),
];
