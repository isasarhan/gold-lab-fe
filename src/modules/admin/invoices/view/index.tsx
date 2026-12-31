'use client'
import { IInvoice, IOrder } from '@/types/invoice';
import React, { FC, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import OrderTable from '../components/order-table';
import { Card, CardContent } from '@/components/ui/card';
import { dateFormatter } from '@/lib/dateFormatter';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import { useErrorMessage } from "@/lib/errors/use-error-message";
import BalanceSlipDialog from '@/components/print/balance-slip-dialog';
import QueryContent from '@/components/common/query-content';
import { invoiceOptions, useDeleteInvoiceOrder } from '@/queries/invoices';
import { invoiceSlip } from '../components/invoice-slip';
import InvoiceViewSkeleton from './skeleton';
import { useTranslations } from 'next-intl';

export interface ViewInvoiceModuleProps {
  id: string;
  canModify?: boolean;
}

const ViewInvoiceModule: FC<ViewInvoiceModuleProps> = ({ id, canModify = false }) => {
  const query = useQuery(invoiceOptions(id));

  return (
    <QueryContent query={query} skeleton={<InvoiceViewSkeleton />}>
      {(invoice) => <InvoiceDetails invoice={invoice} canModify={canModify} updating={query.isFetching || query.isError} />}
    </QueryContent>
  );
};

interface InvoiceDetailsProps {
  invoice: IInvoice;
  canModify: boolean;
  /** The invoice on screen may be out of date, so it can't be printed yet. */
  updating: boolean;
}

const InvoiceDetails: FC<InvoiceDetailsProps> = ({ invoice, canModify, updating }) => {
  const getErrorMessage = useErrorMessage();
  const t = useTranslations('print.dialog');
  const { mutateAsync: deleteOrder } = useDeleteInvoiceOrder();

  const slip = useMemo(
    () =>
      invoiceSlip({
        invoiceNb: invoice.invoiceNb,
        customerName: invoice.customer?.name ?? '',
        date: invoice.date,
        orders: invoice.orders,
      }),
    [invoice],
  );
  const handleDeleteOrder = async (index: number, value?: IOrder) => {
    try {
      await deleteOrder({ orderId: value?._id!, invoiceId: invoice._id });
      toast.success("Order removed successfully!");
    } catch (e: any) {
      toast.error(getErrorMessage(e));
    }
  }
  return (
    <div>
      <div className="mb-4 flex justify-end">
        <BalanceSlipDialog
          slip={slip}
          customerId={invoice.customer?._id}
          saved
          sign={1}
          disabled={updating}
          title={`Invoice #${invoice.invoiceNb}`}
          triggerLabel={t("print")}
          description="Previous balance is calculated as current balance minus this invoice, so it is only exact for the customer's latest invoice."
        />
      </div>
      <div className="grid w-full grid-cols-1 gap-3 mb-6 sm:grid-cols-2 lg:grid-cols-3">
        <Card>
          <CardContent className="text-center text-sm font-medium">
            Customer Name: <span className="font-semibold">{invoice.customer?.name}</span>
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
      <OrderTable
        orders={invoice.orders}
        onDelete={canModify ? handleDeleteOrder : undefined}
        deleteText="This can't be undone."
      />
    </div>
  );
};

export default ViewInvoiceModule;
