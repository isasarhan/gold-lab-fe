import { ColumnDef } from '@tanstack/react-table';
import { createActionsColumn, RowActions } from '@/components/columns/actions-column';
import React from 'react';
import { IExpenseCategory } from '@/types/expense';

export const createExpenseCategoryColumns = (actions: RowActions<IExpenseCategory>): ColumnDef<IExpenseCategory>[] => [
  { header: 'Name', accessorKey: 'name' },
  createActionsColumn(actions),
];
