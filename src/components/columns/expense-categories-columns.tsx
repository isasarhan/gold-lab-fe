import { ColumnDef } from '@tanstack/react-table';
import { Pen, Trash } from 'lucide-react';
import React from 'react';
import { Button } from '@/components/ui/button';
import { IExpenseCategory } from '@/types/expense';

interface Actions {
  onEdit: (category: IExpenseCategory) => void;
  onDelete: (category: IExpenseCategory) => void;
}

/** Without `actions` the table is read-only. */
export const createExpenseCategoryColumns = (actions?: Actions): ColumnDef<IExpenseCategory>[] => [
  { header: 'Name', accessorKey: 'name' },
  ...(actions
    ? [
        {
          id: 'actions',
          header: 'Actions',
          cell: ({ row }) => (
            <div className="flex justify-center gap-1">
              <Button variant="ghost" size="icon" aria-label="Rename category" onClick={() => actions.onEdit(row.original)}>
                <Pen />
              </Button>
              <Button variant="ghost" size="icon" aria-label="Delete category" onClick={() => actions.onDelete(row.original)}>
                <Trash />
              </Button>
            </div>
          ),
        } as ColumnDef<IExpenseCategory>,
      ]
    : []),
];
