'use client'
import { IInvoice, IOrder } from '@/types/invoice';
import React, { FC, useMemo } from 'react';
import OrderTable from '../components/order-table';
import { Card, CardContent } from '@/components/ui/card';
import { dateFormatter } from '@/lib/dateFormatter';
import { Badge } from '@/components/ui/badge';
import { deleteOrder } from '@/network/external/orders';
import { toast } from 'sonner';
import { useErrorMessage } from "@/lib/errors/use-error-message";
import { useRouter } from 'next/navigation';
import { IBalance } from '@/types/balance';
import PrintSlipDialog from '@/components/print/print-slip-dialog';
import { slipBalances } from '@/components/print/slip-balances';
import { invoiceSlip } from '../components/invoice-slip';
import { useTranslations } from 'next-intl';
export interface ViewInvoiceModuleProps {
  invoice: IInvoice;
  balance: IBalance | null;
}
const ViewInvoiceModule: FC<ViewInvoiceModuleProps> = ({ invoice, balance }) => {
  const getErrorMessage = useErrorMessage();
  const router = useRouter()
  const t = useTranslations('print.dialog');
  const slip = useMemo(() => {
    const base = invoiceSlip({
      invoiceNb: invoice.invoiceNb,
      customerName: invoice.customer?.name ?? '',
      date: invoice.date,
      orders: invoice.orders,
    });
    return { ...base, ...slipBalances(balance, base.totals, { saved: true, sign: 1 }) };
  }, [invoice, balance]);
  const handleEditOrder = async (data: IOrder, index: number) => {

  }
  const handleDeleteOrder = async (index: number, value?: IOrder) => {
    try {
      await deleteOrder(value?._id!, { invoiceId: invoice._id! }).then(() => {
        toast.success("Order removed successfully!");
        router.refresh()
      })

    } catch (e: any) {
      toast.error(getErrorMessage(e));
    }
  }
  return (
    <div>
      <div className="mb-4 flex justify-end">
        <PrintSlipDialog
          slip={slip}
          title={`Invoice #${invoice.invoiceNb}`}
          triggerLabel={t("print")}
          description="Previous balance is calculated as current balance minus this invoice, so it is only exact for the customer's latest invoice."
        />
      </div>
      <div className="grid w-full grid-cols-1 gap-3 mb-6 sm:grid-cols-2 lg:grid-cols-3">
        <Card>
          <CardContent className="text-center text-sm font-medium">
            Customer Name: <span className="font-semibold">{invoice.customer.name}</span>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="text-center text-sm font-medium">
            Invoice #: <span className="font-semibold">{invoice.invoiceNb}</span>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="text-center text-sm font-medium">
            Date: <span className="font-semibold">{dateFormatter(invoice.date.toString())}</span>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="text-center text-sm font-medium">
            Total Orders: <Badge className="font-semibold">{invoice.orders.length}</Badge>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="text-center text-sm font-medium">
            Total Weight: <Badge className="font-semibold">{invoice.totalWeight?.toFixed(2)}</Badge>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="text-center text-sm font-medium">
            Total Cash: <Badge className="font-semibold">{invoice.totalCash?.toFixed(2)}</Badge>
          </CardContent>
        </Card>
      </div>
      <OrderTable orders={invoice.orders} onDelete={handleDeleteOrder} onEdit={handleEditOrder} />
    </div>
  );
};

export default ViewInvoiceModule;