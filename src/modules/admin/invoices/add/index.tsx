"use client";
import React, { FC, useState } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { useErrorMessage } from "@/lib/errors/use-error-message";
import { useTranslations } from "next-intl";
import { useAddInvoice } from "@/queries/invoices";
import { useCustomerSelect } from "@/hooks/use-customer-select";
import { IOrder } from "@/types/invoice";
import {
  createOrderSchema,
  OrderValues,
} from "@/components/form/InvoiceForm/validation";
import InvoiceForm, { INVOICE_ITEM_DEFAULTS } from "@/components/form/InvoiceForm";
import { Button } from "@/components/ui/button";
import AddAnotherDialog from "@/components/common/add-another-dialog";
import BalanceSlipDialog from "@/components/print/balance-slip-dialog";
import SlipPreviewButton from "@/components/print/slip-preview-button";
import { useSavePrintFlow } from "@/hooks/use-save-print-flow";
import { invoiceSlip } from "@/modules/admin/invoices/components/invoice-slip";
import { logger } from "@/lib/logging";

const AddInvoiceModule: FC = () => {
  const getErrorMessage = useErrorMessage();
  const tErrors = useTranslations("errors");
  const { customers, emptyText } = useCustomerSelect();
  const { mutateAsync: addInvoice } = useAddInvoice();
  const orderForm = useForm<OrderValues>({
    resolver: zodResolver(createOrderSchema()),
    defaultValues: { ...INVOICE_ITEM_DEFAULTS, date: new Date() },
  });

  const [orders, setOrders] = useState<IOrder[]>([]);
  const flow = useSavePrintFlow();
  const [savedCustomer, setSavedCustomer] = useState<string>();

  const handleOrdersChange = (next: IOrder[]) => {
    setOrders(next);
    flow.onItemsChange();
  };

  const customerName = (id?: string) =>
    customers.find((c) => c._id === id)?.name ?? "";

  // Customer / invoice # / date come from the details card and apply to every item.
  const withHeader = () => {
    const { customer, invoiceNb, date } = orderForm.getValues();
    return {
      customer,
      invoiceNb,
      date,
      orders: orders.map((order) => ({ ...order, customer, invoiceNb, date })),
    };
  };

  const handleError = (e: any) => {
    logger.debug("Form validation failed", { fields: Object.keys(e ?? {}) });
    toast.error(tErrors("form.fixFields"));
  };

  const handleSave = async () => {
    const invoice = withHeader();
    try {
      const created = await addInvoice(invoice);
      toast.success("Invoice added successfully!");

      setSavedCustomer(invoice.customer);
      // The print dialog fetches the new balance itself, so a failure there never looks like a failed save.
      flow.onSaved(
        invoiceSlip({ ...invoice, customerName: customerName(invoice.customer) }),
        created?._id,
      );
    } catch (e: any) {
      toast.error(getErrorMessage(e));
    }
  };

  const startNewInvoice = () => {
    setOrders([]);
    orderForm.reset({ ...INVOICE_ITEM_DEFAULTS, date: new Date() });
    flow.startNew();
  };

  return (
    <>
      <InvoiceForm
        form={orderForm}
        orders={orders}
        onOrdersChange={handleOrdersChange}
        customers={customers}
        customersEmptyText={emptyText}
        onSubmit={handleSave}
        onError={handleError}
        saved={flow.saved}
        preview={
          <SlipPreviewButton
            title="Invoice preview"
            sign={1}
            disabled={orders.length === 0}
            getSlip={() => {
              const invoice = withHeader();
              return {
                slip: invoiceSlip({ ...invoice, customerName: customerName(invoice.customer) }),
                customerId: invoice.customer,
              };
            }}
          />
        }
      />
      <BalanceSlipDialog
        slip={flow.slip}
        customerId={savedCustomer}
        saved
        sign={1}
        title={`Invoice #${flow.slip?.number ?? ""} saved`}
        description="The invoice was saved. Print it now, or close this window to continue."
        open={flow.printOpen}
        onOpenChange={flow.onPrintOpenChange}
      />
      <AddAnotherDialog
        open={flow.askOpen}
        onOpenChange={flow.onAskOpenChange}
        onConfirm={startNewInvoice}
        title="Add a new invoice?"
        description="Yes clears the form for a new invoice. No keeps this invoice on screen."
        confirmLabel="Yes, new invoice"
        extra={
          flow.savedId && (
            <Button asChild variant="link" className="px-0">
              <Link href={`/admin/invoices/${flow.savedId}`}>View invoice</Link>
            </Button>
          )
        }
      />
    </>
  );
};

export default AddInvoiceModule;
