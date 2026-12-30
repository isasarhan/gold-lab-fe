'use client'
import React, { FC, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { toast } from 'sonner';
import { useErrorMessage } from "@/lib/errors/use-error-message";
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import Table from '@/components/common/table';
import { createReceiptColumns } from '@/components/columns/receipts-columns';
import PrintSlipDialog from '@/components/print/print-slip-dialog';
import { slipBalances } from '@/components/print/slip-balances';
import { dateFormatter } from '@/lib/dateFormatter';
import { deleteReceipt } from '@/network/external/receipts';
import { IBalance } from '@/types/balance';
import { IِReceipt } from '@/types/receipts';
import { receiptSlip } from '../components/receipt-slip';

export interface ViewReceiptModuleProps {
  receipt: IِReceipt;
  /** All receipt lines with the same customer + invoice # (includes `receipt`). */
  lines: IِReceipt[];
  balance: IBalance | null;
  canModify?: boolean;
}

const ViewReceiptModule: FC<ViewReceiptModuleProps> = ({ receipt, lines, balance, canModify = false }) => {
  const getErrorMessage = useErrorMessage();
  const router = useRouter();
  const t = useTranslations('print.dialog');

  const slip = useMemo(() => {
    const base = receiptSlip({
      invoiceNb: receipt.invoiceNb,
      customerName: receipt.customer?.name ?? '',
      date: receipt.date,
      receipts: lines,
    });
    return { ...base, ...slipBalances(balance, base.totals, { saved: true, sign: -1 }) };
  }, [receipt, lines, balance]);

  const handleDelete = async (item: IِReceipt) => {
    try {
      await deleteReceipt(item._id!);
      toast.success('Receipt line removed successfully!');
      // The opened line itself is gone: go back to the list instead of a missing page.
      if (item._id === receipt._id) router.push('/admin/receipts');
      else router.refresh();
    } catch (e: any) {
      toast.error(getErrorMessage(e));
    }
  };

  const columns = useMemo(
    () => createReceiptColumns(handleDelete, canModify, { showView: false }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [canModify, receipt._id],
  );

  return (
    <div>
      <div className="mb-4 flex justify-end">
        <PrintSlipDialog
          slip={slip}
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
      <Table data={lines} columns={columns} />
    </div>
  );
};

export default ViewReceiptModule;
