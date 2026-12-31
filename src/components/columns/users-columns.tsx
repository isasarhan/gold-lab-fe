import { ColumnDef } from '@tanstack/react-table';
import { createActionsColumn, RowActions } from '@/components/columns/actions-column';
import { Switch } from '@/components/ui/switch';
import { IUser } from '@/types/user';
import React from 'react';

/** Without `onChangeApproval` the approval column is left out. */
export const createUserColumns = (
  actions: RowActions<IUser>,
  onChangeApproval?: (user: IUser) => void,
): ColumnDef<IUser>[] => [
  { header: 'User Name', accessorKey: 'username' },
  { header: 'Role', accessorKey: 'role' },
  ...(onChangeApproval
    ? [
        {
          id: 'isApproved',
          header: 'Is Approved',
          cell: ({ row }) => (
            <Switch
              aria-label="Approved"
              checked={row.original.isApproved}
              onCheckedChange={() => onChangeApproval(row.original)}
            />
          ),
        } as ColumnDef<IUser>,
      ]
    : []),
  createActionsColumn(actions),
];
