import { ColumnDef } from '@tanstack/react-table';
import { IِReceipt } from '@/types/receipts';
import { dateFormatter } from '@/lib/dateFormatter';
import ConfirmDialog from '@/components/common/discard-dialog';
import { Eye, Trash } from 'lucide-react';
import Link from 'next/link';
import React from 'react';

export const createReceiptColumns = (
  onDelete: (item: IِReceipt) => void,
  canModify: boolean = false,
  { showView = true }: { showView?: boolean } = {},
): ColumnDef<IِReceipt>[] => [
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
  ...(showView ? [
    {
      id: 'view',
      header: 'View',
      cell: ({ row }: { row: any }) => (
        <div className="flex justify-center">
          <Link href={`/admin/receipts/${row.original._id}`}>
            <Eye />
          </Link>
        </div>
      ),
    } as ColumnDef<IِReceipt>,
  ] : []),
  ...(canModify ? [
    {
      id: 'delete',
      header: 'Delete',
      cell: ({ row }: { row: any }) => (
        <div className="flex justify-center">
          <ConfirmDialog
            onConfirm={() => onDelete(row.original)}
            text="Delete Order"
            title="Delete Order"
            description="Are you sure you want to delete order?"
          >
            <Trash size={20} />
          </ConfirmDialog>
        </div>
      ),
    } as ColumnDef<IِReceipt>,
  ] : []),
];
