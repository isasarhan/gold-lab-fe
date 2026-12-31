'use client'
import React, { FC, useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { toast } from 'sonner';
import { useErrorMessage } from "@/lib/errors/use-error-message";
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import ItemsTable from '@/components/common/items-table';
import { receiptLineColumns } from '@/components/columns/receipts-columns';
import BalanceSlipDialog from '@/components/print/balance-slip-dialog';
import QueryContent from '@/components/common/query-content';
import { dateFormatter } from '@/lib/dateFormatter';
import { receiptBatchOptions, useDeleteReceipt } from '@/queries/receipts';
import { IِReceipt } from '@/types/receipts';
import { receiptSlip } from '../components/receipt-slip';
import ReceiptViewSkeleton from './skeleton';

export interface ViewReceiptModuleProps {
  id: string;
  canModify?: boolean;
}

const ViewReceiptModule: FC<ViewReceiptModuleProps> = ({ id, canModify = false }) => {
  // Deleting the opened line: stop refreshing it, since it's about to disappear.
  const [closing, setClosing] = useState(false);
  const query = useQuery({ ...receiptBatchOptions(id), enabled: !closing });

  return (
    <QueryContent query={query} skeleton={<ReceiptViewSkeleton />}>
      {({ receipt, lines }) => (
        <ReceiptDetails
          receipt={receipt}
          lines={lines}
          canModify={canModify}
          updating={query.isFetching || query.isError}
          onClosingChange={setClosing}
        />
      )}
    </QueryContent>
  );
};

interface ReceiptDetailsProps {
  receipt: IِReceipt;
  lines: IِReceipt[];
  canModify: boolean;
  /** The lines on screen may be out of date, so they can't be printed yet. */
  updating: boolean;
  onClosingChange: (closing: boolean) => void;
}

const ReceiptDetails: FC<ReceiptDetailsProps> = ({ receipt, lines, canModify, updating, onClosingChange }) => {
  const getErrorMessage = useErrorMessage();
  const router = useRouter();
  const { mutateAsync: deleteReceipt } = useDeleteReceipt();
  const t = useTranslations('print.dialog');

  const slip = useMemo(
    () =>
      receiptSlip({
        invoiceNb: receipt.invoiceNb,
        customerName: receipt.customer?.name ?? '',
        date: receipt.date,
        receipts: lines,
      }),
    [receipt, lines],
  );

  const handleDelete = async (_index: number, item: IِReceipt) => {
    const isOpenedLine = item._id === receipt._id;
    if (isOpenedLine) onClosingChange(true);
    try {
      await deleteReceipt(item._id!);
      toast.success('Receipt line removed successfully!');
      // The opened line itself is gone: go back to the list instead of a missing page.
      if (isOpenedLine) router.push('/admin/receipts');
    } catch (e: any) {
      onClosingChange(false);
      toast.error(getErrorMessage(e));
    }
  };

  return (
    <div>
      <div className="mb-4 flex justify-end">
        <BalanceSlipDialog
          slip={slip}
          customerId={receipt.customer?._id}
          saved
          sign={-1}
          disabled={updating}
          title={`Receipt #${receipt.invoiceNb}`}
          triggerLabel={t('print')}
          description="Previous balance is calculated as current balance plus this receipt, so it is only exact for the customer's latest document."
        />
      </div>
      <div className="grid w-full grid-cols-1 gap-3 mb-6 sm:grid-cols-2 lg:grid-cols-3">
        <Card>
          <CardContent className="text-center text-sm font-medium">
            Customer Name: <span className="font-semibold">{receipt.customer?.name}</span>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="text-center text-sm font-medium">
            Invoice #: <span className="font-semibold">{receipt.invoiceNb}</span>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="text-center text-sm font-medium">
            Date: <span className="font-semibold">{dateFormatter(receipt.date.toString())}</span>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="text-center text-sm font-medium">
            Total Lines: <Badge className="font-semibold">{lines.length}</Badge>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="text-center text-sm font-medium">
            Total Weight: <Badge className="font-semibold">{slip.totals.gold.toFixed(2)}</Badge>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="text-center text-sm font-medium">
            Total Cash: <Badge className="font-semibold">{slip.totals.cash.toFixed(2)}</Badge>
          </CardContent>
        </Card>
      </div>
      <ItemsTable
        items={lines}
        columns={receiptLineColumns}
        itemName="receipt line"
        deleteText="The customer's balance changes too. This can't be undone."
        onDelete={canModify ? handleDelete : undefined}
      />
    </div>
  );
};

export default ViewReceiptModule;
